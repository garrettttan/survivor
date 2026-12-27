import { Controller, Get, Inject, NotFoundException } from '@nestjs/common';
import type { AdminHomeResponse } from 'shared/admin-home';
import { SeasonRepository } from '../seasons/season.repository.js';
import { MOCK_EPISODES } from '../seasons/seasons.controller.js';

@Controller('admin/seasons')
export class AdminSeasonsController {
  // Named explicitly because `vercel dev` compiles without the type information Nest would use to find it
  constructor(@Inject(SeasonRepository) private readonly seasonRepository: SeasonRepository) {}

  @Get('latest/home')
  async getLatestHome(): Promise<AdminHomeResponse> {
    const [latestSeason] = await this.seasonRepository.findAllSeasons();
    if (!latestSeason) throw new NotFoundException();

    const episodes = await this.seasonRepository.findEpisodes(latestSeason.number);
    return {
      seasonNumber: latestSeason.number,
      episodes: episodes.map(episode => ({
        ...episode,
        // Mocked until there's an events table to read from. Repeats because seasons run longer than the mock data.
        events: MOCK_EPISODES[episode.number % MOCK_EPISODES.length].events,
      })),
    };
  }
}
