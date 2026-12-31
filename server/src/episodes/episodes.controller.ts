import { Controller, Get, NotFoundException, Param, ParseIntPipe } from '@nestjs/common';
import type { EpisodeResponse } from 'shared/episode';
import { MOCK_CHART_DATA, MOCK_EPISODES } from '../seasons/seasons.controller.js';

@Controller('episodes')
export class EpisodesController {
  @Get(':id')
  get(@Param('id', ParseIntPipe) id: number): EpisodeResponse {
    const episode = getMockEpisode(id);
    if (!episode) throw new NotFoundException();
    return episode;
  }
}

// IDs match the castaways endpoint's
const KAI = { id: 101, shortName: 'Kai', eliminated: false };
const PRIYA = { id: 102, shortName: 'Priya', eliminated: false };
const SAM = { id: 103, shortName: 'Sam', eliminated: false };
const THEO = { id: 105, shortName: 'Theo', eliminated: true };
const ROSA = { id: 108, shortName: 'Rosa', eliminated: false };
const OLLIE = { id: 109, shortName: 'Ollie', eliminated: false };
const JUN = { id: 110, shortName: 'Jun', eliminated: false };

// Only episode 7 has mock events
const MOCK_DETAILS: Record<number, Pick<EpisodeResponse, 'headlines' | 'events'> | undefined> = {
  207: {
    headlines: ['Kai Moreno won immunity', 'Theo Park voted out 5–2'],
    events: [
      {
        label: '◆ Advantage',
        outcomes: [{ text: ['Found ', { type: 'advantage', name: 'Extra vote' }], castaways: [SAM], points: 2 }],
      },
      {
        label: 'Immunity & reward challenge',
        outcomes: [
          { text: ['Won individual immunity'], castaways: [KAI], points: 4 },
          { text: ['Won individual reward'], castaways: [PRIYA], points: 3 },
        ],
      },
      {
        label: 'Tribal Council',
        outcomes: [
          {
            text: ['5 votes for ', { type: 'castaway', castaway: THEO }],
            castaways: [KAI, ROSA, PRIYA, SAM, OLLIE],
            points: 1,
          },
          { text: ['2 votes for ', { type: 'castaway', castaway: PRIYA }], castaways: [THEO, JUN], points: -1 },
        ],
      },
      { label: 'Camp moment', outcomes: [{ text: ['Cried on camera'], castaways: [JUN], points: -1 }] },
    ],
  },
};

// Mocked until there's a database to read from. Built on the home page's data so the two pages agree.
function getMockEpisode(id: number): EpisodeResponse | undefined {
  const episode = MOCK_EPISODES.find(e => e.id === id);
  if (!episode) return undefined;

  const { number, title, events } = episode;
  return {
    id,
    number,
    title,
    airDate: new Date(Date.UTC(2026, 8, 25 + 7 * (number - 1))).toISOString().slice(0, 10),   // weekly from Sep 25
    headlines: events,
    events: [],
    ...MOCK_DETAILS[id],
    teams: MOCK_CHART_DATA
      .map(({ teamId, teamName, episodePoints }) => ({ id: teamId, name: teamName, points: episodePoints[number - 1] }))
      .sort((a, b) => b.points - a.points),
    previousEpisodeId: MOCK_EPISODES.find(e => e.number === number - 1)?.id,
    nextEpisodeId: MOCK_EPISODES.find(e => e.number === number + 1)?.id,
  };
}
