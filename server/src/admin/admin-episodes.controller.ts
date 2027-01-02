import {
  BadRequestException, Body, Controller, Get, HttpCode, Inject, NotFoundException, Param, ParseIntPipe, Post,
  Query, UnprocessableEntityException,
} from '@nestjs/common';
import type { AdminEpisodeResponse } from 'shared/admin-episode';
import { newEventSchema, type NewEventRequest, type ValidateEventResponse } from 'shared/admin-event';
import type { GameEventDisplay } from 'shared/episode';
import type { GameStateResponse } from 'shared/game-state';
import { getShortNames } from '../castaways/castaway-short-names.js';
import { type ReplayEvent, Season } from '../domain/season.js';
import { PresenterContext, toEventLabel, toOutcomeDisplays } from '../episodes/game-event.presenter.js';
import { SeasonRepository } from '../seasons/season.repository.js';

@Controller('admin/episodes')
export class AdminEpisodesController {
  // Named explicitly because `vercel dev` compiles without the type information Nest would use to find it
  constructor(@Inject(SeasonRepository) private readonly seasonRepository: SeasonRepository) { }

  @Get(':id')
  async get(@Param('id', ParseIntPipe) id: number): Promise<AdminEpisodeResponse> {
    const { episode, castaways, tribes, replayResult } = await this.loadAndReplayEvents(id);
    const presenterContext = new PresenterContext(castaways, tribes, replayResult.state);
    const events: GameEventDisplay[] = replayResult.eventResults
      .filter(({ episodeNumber }) => episodeNumber === episode.number)
      .map(({ payload, outcomes }) => ({
        label: toEventLabel(payload),
        outcomes: toOutcomeDisplays(presenterContext, outcomes),
      }));
    const { number, title, airDate } = episode;
    return { id, number, title, airDate, events };
  }

  /** The game just before `position`, which means the same as it does when adding an event. */
  @Get(':id/game-state')
  async getGameState(
    @Param('id', ParseIntPipe) id: number,
    @Query('position', ParseIntPipe) position: number,
  ): Promise<GameStateResponse> {
    const { episode, castaways, tribes, gameEvents, season } = await this.loadSeason(id);
    const { state } = season.replay(gameEvents.slice(0, getReplayIndex(gameEvents, episode, position)));
    const shortNames = getShortNames(castaways);
    return {
      tribes,
      castaways: castaways.map(({ id }) => ({ id, shortName: shortNames.get(id)!, eliminated: !state.isActive(id) })),
      advantages: Array.from(state.allAdvantages(), ([id, { name, holderId }]) => ({ id, name, holderId })),
    };
  }

  /** Saves nothing. Breaking a game rule is still a 200, because the check itself worked. */
  @Post(':id/events/validate')
  @HttpCode(200)
  async validateEvent(
    @Param('id', ParseIntPipe) id: number,
    @Body({ schema: newEventSchema }) newEvent: NewEventRequest,
  ): Promise<ValidateEventResponse> {
    const { replayResult: { errors } } = await this.loadAndReplayEvents(id, newEvent);
    return { errors };
  }

  /** Responds with a 422 and the `errors` if the event breaks a game rule. */
  @Post(':id/events')
  async createEvent(
    @Param('id', ParseIntPipe) id: number,
    @Body({ schema: newEventSchema }) newEvent: NewEventRequest,
  ): Promise<void> {
    const { replayResult: { errors } } = await this.loadAndReplayEvents(id, newEvent);
    if (errors.length > 0) {
      throw new UnprocessableEntityException({ errors });
    }
    // Two saves at once can both pass the check above and then break a rule together, because it runs before the insert's
    // transaction. Unlikely with one admin. Fixing it means locking the season, then checking and inserting in one transaction.
    await this.seasonRepository.insertGameEvent(id, newEvent.position, newEvent.event);
  }

  /** Replays the episode's whole season, with `newEvent` added if there is one. */
  private async loadAndReplayEvents(episodeId: number, newEvent?: NewEventRequest) {
    const { episode, castaways, tribes, gameEvents, season } = await this.loadSeason(episodeId);
    const replayEvents: ReplayEvent[] = [...gameEvents];

    if (newEvent) {
      // Every saved event is replayed, because the new one can break those after it
      const index = getReplayIndex(gameEvents, episode, newEvent.position);
      replayEvents.splice(index, 0, { episodeNumber: episode.number, payload: newEvent.event });
    }

    return { episode, castaways, tribes, replayResult: season.replay(replayEvents) };
  }

  /** Loads the episode and its whole season. */
  private async loadSeason(episodeId: number) {
    const episode = await this.seasonRepository.findEpisode(episodeId);
    if (!episode) throw new NotFoundException();
    const [castaways, tribes, gameEvents] = await Promise.all([
      this.seasonRepository.findCastaways(episode.seasonNumber),
      this.seasonRepository.findTribes(episode.seasonNumber),
      this.seasonRepository.findGameEvents(episode.seasonNumber),
    ]);
    const season = new Season(castaways.map(c => c.id), tribes.map(t => t.id));
    return { episode, castaways, tribes, gameEvents, season };
  }
}

/** Turns a position within the episode into an index in the season's events. */
function getReplayIndex(
  gameEvents: { episodeId: number, episodeNumber: number }[],
  episode: { id: number, number: number },
  position: number,
): number {
  // Outside this range is another episode's events
  const episodeEventsCount = gameEvents.filter(e => e.episodeId === episode.id).length;
  if (position < 0 || position > episodeEventsCount) throw new BadRequestException();

  const earlierCount = gameEvents.filter(e => e.episodeNumber < episode.number).length;
  return earlierCount + position;
}
