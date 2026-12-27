import { Controller, Get, Inject, NotFoundException, Param, ParseIntPipe } from '@nestjs/common';
import type { AdminEpisodeResponse } from 'shared/admin-episode';
import type { GameStateResponse } from 'shared/game-state';
import { SeasonRepository } from '../seasons/season.repository.js';

@Controller('admin/episodes')
export class AdminEpisodesController {
  // Named explicitly because `vercel dev` compiles without the type information Nest would use to find it
  constructor(@Inject(SeasonRepository) private readonly seasonRepository: SeasonRepository) {}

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
    return { tribes, castaways };
  }
}
