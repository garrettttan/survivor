import { Controller, Get, Inject, NotFoundException } from '@nestjs/common';
import type { Castaway, Episode, HomeResponse, TeamStanding } from 'shared/home';
import type { ScoringCategory, ScoringRule } from 'shared/scoring';
import { SeasonRepository } from './season.repository.js';
import { SCORED_OUTCOMES } from '../domain/outcome-types.js';

@Controller('seasons')
export class SeasonsController {
  // Named explicitly because `vercel dev` compiles without the type information Nest would use to find it
  constructor(@Inject(SeasonRepository) private readonly seasonRepository: SeasonRepository) {}

  @Get()
  getSeasons(): Promise<{ number: number }[]> {
    return this.seasonRepository.findAll();
  }

  @Get('latest/home')
  getLatest(): HomeResponse {
    return MOCK_RESPONSE;
  }

  @Get('latest/scoring')
  async getLatestScoring(): Promise<ScoringCategory[]> {
    const [latestSeason] = await this.seasonRepository.findAll();
    if (!latestSeason) throw new NotFoundException();

    const scoringRules = await this.seasonRepository.findScoringRules(latestSeason.number);
    // The sheet shows rules in the order it gets them, and the query doesn't guarantee one
    const displayOrder = Object.keys(SCORED_OUTCOMES);
    scoringRules.sort((a, b) => displayOrder.indexOf(a.outcomeType) - displayOrder.indexOf(b.outcomeType));

    const categories = new Map<string, ScoringCategory>();
    scoringRules.forEach(({ outcomeType, points }) => {
      const outcomeInfo = SCORED_OUTCOMES[outcomeType];
      const rule: ScoringRule = {
        name: outcomeInfo.name,
        description: outcomeInfo.description,
        points,
      };
      const category = categories.get(outcomeInfo.category);
      if (category) {
        category.rules.push(rule);
      } else {
        categories.set(outcomeInfo.category, {
          name: outcomeInfo.category,
          rules: [rule],
        });
      }
    });
    return [...categories.values()];
  }
}

// Mocked until there's a database to read from
export const MOCK_TEAM_STANDINGS: TeamStanding[] = [
  { id: 1, name: 'Amie', rank: 1, ranksGained: 0, activeCount: 3, memberCount: 5, points: 79, winnerPickId: 102 },
  { id: 3, name: 'Bea', rank: 2, ranksGained: 0, activeCount: 4, memberCount: 5, points: 75, winnerPickId: 101 },
  { id: 6, name: 'Elliot', rank: 3, ranksGained: 1, activeCount: 3, memberCount: 5, points: 64, winnerPickId: 103 },
  { id: 4, name: 'Carlos', rank: 4, ranksGained: -1, activeCount: 2, memberCount: 5, points: 62, winnerPickId: 104 },
  { id: 2, name: 'Andrew', rank: 5, ranksGained: 1, activeCount: 2, memberCount: 5, points: 51, winnerPickId: 106 },
  { id: 7, name: 'Fiona', rank: 6, ranksGained: -1, activeCount: 2, memberCount: 5, points: 48, winnerPickId: 102 },
  { id: 5, name: 'Dana', rank: 7, ranksGained: 0, activeCount: 1, memberCount: 5, points: 38, winnerPickId: 101 },
];

export const MOCK_EPISODES: Episode[] = [
  { id: 210, number: 10, title: 'The Tide Turns', events: ['Nina Cole voted out', 'Bea scored most'] },
  { id: 209, number: 9, title: 'Blood in the Water', events: ['Caleb Stone voted out', 'Iris Vance won immunity'] },
  { id: 208, number: 8, title: 'No Good Deed', events: ['Ruth Abara voted out', 'Bea scored most'] },
  { id: 207, number: 7, title: 'Heavy Is the Head That Wears the Crown', events: ['Theo Park voted out', 'Amie scored most'] },
  { id: 206, number: 6, title: 'A Tribe Called Merge', events: ['Lena Cho voted out', 'Tribes merged into Lagi'] },
  { id: 205, number: 5, title: 'Double or Nothing', events: ['Mara Bell voted out', 'Kalo won immunity'] },
  { id: 204, number: 4, title: 'Trust Falls', events: ['Owen Reyes voted out', 'Bea scored most'] },
  { id: 203, number: 3, title: 'Smoke on the Water', events: ['Priya Nair voted out', 'Kalo won immunity'] },
  { id: 202, number: 2, title: 'The Idol Rumor', events: ['Grant Willis voted out', 'Carlos scored most'] },
  { id: 201, number: 1, title: 'Welcome to the Jungle', events: ['June Abbott voted out', 'Kalo won immunity'] },
];

export const MOCK_CHART_DATA = [
  {
    teamId: 1,
    teamName: 'Amie',
    episodePoints: [5, 5, 9, 12, 9, 12, 9, 5, 8, 5],
    ranks: [4, 4, 2, 1, 1, 1, 1, 1, 1, 1],
  },
  {
    teamId: 3,
    teamName: 'Bea',
    episodePoints: [8, 4, 6, 8, 10, 7, 5, 9, 6, 12],
    ranks: [2, 2, 3, 3, 2, 3, 2, 2, 2, 2],
  },
  {
    teamId: 4,
    teamName: 'Carlos',
    episodePoints: [9, 6, 7, 7, 6, 9, 1, 4, 9, 4],
    ranks: [1, 1, 1, 2, 3, 2, 3, 3, 3, 4],
  },
  {
    teamId: 2,
    teamName: 'Andrew',
    episodePoints: [2, 4, 3, 4, 7, 6, 6, 4, 9, 6],
    ranks: [7, 7, 7, 7, 7, 7, 6, 6, 6, 5],
  },
  {
    teamId: 5,
    teamName: 'Dana',
    episodePoints: [3, 5, 4, 5, 4, 6, 1, 3, 2, 5],
    ranks: [6, 5, 6, 6, 6, 6, 7, 7, 7, 7],
  },
  {
    teamId: 6,
    teamName: 'Elliot',
    episodePoints: [6, 5, 5, 6, 8, 4, 7, 6, 8, 9],
    ranks: [3, 3, 4, 4, 4, 4, 4, 4, 4, 3],
  },
  {
    teamId: 7,
    teamName: 'Fiona',
    episodePoints: [4, 3, 7, 5, 4, 6, 6, 5, 6, 2],
    ranks: [5, 6, 5, 5, 5, 5, 5, 5, 5, 6],
  },
];

const LAGI = { name: 'Lagi', color: '#1f7a5a' };
const VATU = { name: 'Vatu', color: '#b83a2d' };

export const MOCK_CASTAWAYS: Castaway[] = [
  { id: 101, name: 'Kai Moreno', note: '◆ Idol', tribe: LAGI, eliminated: false, teamId: 1, teamName: 'Amie', points: 26 },
  { id: 102, name: 'Priya Das', tribe: LAGI, eliminated: false, teamId: 3, teamName: 'Bea', points: 24 },
  { id: 103, name: 'Sam Reyes', note: '◆ Extra vote', tribe: LAGI, eliminated: false, teamId: 4, teamName: 'Carlos', points: 19 },
  { id: 104, name: 'Iris Vance', tribe: LAGI, eliminated: false, teamId: 6, teamName: 'Elliot', points: 17 },
  { id: 105, name: 'Theo Park', note: '7th out', tribe: LAGI, eliminated: true, teamId: 1, teamName: 'Amie', points: 14 },
  { id: 106, name: 'Nina Cole', note: '10th out', tribe: LAGI, eliminated: true, teamId: 5, teamName: 'Dana', points: 11 },
  { id: 107, name: 'Mara Bell', note: '5th out', tribe: VATU, eliminated: true, teamId: 1, teamName: 'Amie', points: -9 },
];

const MOCK_RESPONSE: HomeResponse = {
  seasonNumber: 51,
  standings: MOCK_TEAM_STANDINGS,
  episodes: MOCK_EPISODES,
  chart: MOCK_CHART_DATA,
  castaways: MOCK_CASTAWAYS,
};
