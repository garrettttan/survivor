import { Controller, Get, Inject, NotFoundException, Param, ParseIntPipe } from '@nestjs/common';
import type { AdminEpisodeResponse } from 'shared/admin-episode';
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
}
