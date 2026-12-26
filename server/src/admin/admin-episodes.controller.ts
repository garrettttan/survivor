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

  // Will take an `after` query param with an event's ID. Without it, the state is from the start of the episode.
  @Get(':id/game-state')
  getGameState(): GameStateResponse {
    return MOCK_GAME_STATE;
  }
}

// Mocked until there's an events table to work the state out from
const MOCK_GAME_STATE: GameStateResponse = {
  tribes: [
    { id: 1, name: 'Savu', color: '#1f7a5a' },
    { id: 2, name: 'Toka', color: '#c9931a' },
  ],
  castaways: [
    'Kai Moreno', 'Priya Das', 'Lewis Tan', 'Sam Reyes', 'Rosa Lind', 'Jun Ito', 'Theo Park', 'Mara Bell',
    'Ollie Grant', 'Ben Ortiz', 'Tessa Kim', 'Nina Patel', 'Cole Vance', 'Maya Lin', 'Eli Brooks', 'Zoe Hart',
    'Owen Shaw', 'Iris Chen', 'Jude Fox', 'Ada Cruz', 'Noah Reid',
  ].map((name, i) => ({ id: i + 1, name })),
};
