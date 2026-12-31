import {
  BadRequestException, Body, Controller, Get, HttpCode, Inject, NotFoundException, Param, ParseIntPipe, Post,
  UnprocessableEntityException,
} from '@nestjs/common';
import type { AdminEpisodeResponse } from 'shared/admin-episode';
import { newEventSchema, type NewEventRequest, type ValidateEventResponse } from 'shared/admin-event';
import type { GameStateResponse } from 'shared/game-state';
import { getShortNames } from '../castaways/castaway-short-names.js';
import { type ReplayEvent, Season } from '../domain/season.js';
import { SeasonRepository } from '../seasons/season.repository.js';

@Controller('admin/episodes')
export class AdminEpisodesController {
  // Named explicitly because `vercel dev` compiles without the type information Nest would use to find it
  constructor(@Inject(SeasonRepository) private readonly seasonRepository: SeasonRepository) { }

  @Get(':id')
  async get(@Param('id', ParseIntPipe) id: number): Promise<AdminEpisodeResponse> {
    const episode = await this.seasonRepository.findEpisode(id);
    if (!episode) throw new NotFoundException();
    // Empty until there's an events table to read from
    return { ...episode, eventGroups: [] };
  }

  // Ignores the episode for now and returns everyone in the latest season.
  // Will take an `after` query param with an event's ID. Without it, the state is from the start of the episode.
  @Get(':id/game-state')
  async getGameState(): Promise<GameStateResponse> {
    const latestSeason = await this.seasonRepository.findLatestSeason();
    if (!latestSeason) throw new NotFoundException();

    const [castaways, tribes] = await Promise.all([
      this.seasonRepository.findCastaways(latestSeason),
      this.seasonRepository.findTribes(latestSeason),
    ]);
    const shortNames = getShortNames(castaways);
    return {
      tribes,
      // Nobody is eliminated yet, because there are no events that eliminate castaways
      castaways: castaways.map(({ id }) => ({ id, shortName: shortNames.get(id)!, eliminated: false })),
    };
  }

  /** Saves nothing. Breaking a game rule is still a 200, because the check itself worked. */
  @Post(':id/events/validate')
  @HttpCode(200)
  async validateEvent(
    @Param('id', ParseIntPipe) id: number,
    @Body({ schema: newEventSchema }) newEvent: NewEventRequest,
  ): Promise<ValidateEventResponse> {
    const errors = await this.calculateEventErrors(id, newEvent);
    return { errors };
  }

  /** Responds with a 422 and the `errors` if the event breaks a game rule. */
  @Post(':id/events')
  async createEvent(
    @Param('id', ParseIntPipe) id: number,
    @Body({ schema: newEventSchema }) newEvent: NewEventRequest,
  ): Promise<void> {
    const errors = await this.calculateEventErrors(id, newEvent);
    if (errors.length > 0) {
      throw new UnprocessableEntityException({ errors });
    }
    // Two saves at once can both pass the check above and then break a rule together, because it runs before the insert's
    // transaction. Unlikely with one admin. Fixing it means locking the season, then checking and inserting in one transaction.
    await this.seasonRepository.insertGameEvent(id, newEvent.position, newEvent.event);
  }

  private async calculateEventErrors(episodeId: number, newEvent: NewEventRequest): Promise<string[]> {
    const latestSeason = await this.seasonRepository.findLatestSeason();
    if (!latestSeason) throw new NotFoundException();
    const [episode, castaways, tribes, gameEvents] = await Promise.all([
      this.seasonRepository.findEpisode(episodeId),
      this.seasonRepository.findCastaways(latestSeason),
      this.seasonRepository.findTribes(latestSeason),
      this.seasonRepository.findGameEvents(latestSeason),
    ]);
    if (!episode) throw new NotFoundException();

    // Any further and the event would land in a later episode
    const episodeEventsCount = gameEvents.filter(e => e.episodeId === episodeId).length;
    if (newEvent.position > episodeEventsCount) throw new BadRequestException();

    // Every saved event is replayed, because the new one can break those after it
    const earlierCount = gameEvents.filter(e => e.episodeNumber < episode.number).length;
    const replayEvents: ReplayEvent[] = [...gameEvents];
    replayEvents.splice(earlierCount + newEvent.position, 0, { episodeNumber: episode.number, payload: newEvent.event });

    const season = new Season(castaways.map(c => c.id), tribes.map(t => t.id));
    return season.replay(replayEvents).errors;
  }
}
