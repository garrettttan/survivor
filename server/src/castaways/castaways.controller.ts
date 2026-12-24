import { Controller, Get, NotFoundException, Param, ParseIntPipe } from '@nestjs/common';
import type { CastawayResponse } from 'shared/castaway';

@Controller('castaways')
export class CastawaysController {
  @Get(':id')
  // Path params arrive as strings whatever their type says, so the pipe does the conversion
  getCastaway(@Param('id', ParseIntPipe) id: number): CastawayResponse {
    const castaway = MOCK_CASTAWAYS.find(castaway => castaway.id === id);
    if (!castaway) {
      throw new NotFoundException();
    }
    return castaway;
  }
}

// Mocked until there's a database to read from
const ALL_TEAM_IDS = [1, 2, 3, 4, 5, 6, 7];

const LAGI = { name: 'Lagi', color: '#1f7a5a' };
const KALO = { name: 'Kalo', color: '#c9931a' };
const VATU = { name: 'Vatu', color: '#b83a2d' };

// IDs match the home endpoint's for the castaways it has
const KAI = { id: 101, name: 'Kai Moreno', eliminated: false };
const PRIYA = { id: 102, name: 'Priya Das', eliminated: false };
const SAM = { id: 103, name: 'Sam Reyes', eliminated: false };
const THEO = { id: 105, name: 'Theo Park', eliminated: true };
const MARA = { id: 107, name: 'Mara Bell', eliminated: true };
const ROSA = { id: 108, name: 'Rosa Lind', eliminated: false };
const OLLIE = { id: 109, name: 'Ollie Grant', eliminated: false };
const JUN = { id: 110, name: 'Jun Ito', eliminated: false };
const BEN = { id: 111, name: 'Ben Ortiz', eliminated: true };
const TESSA = { id: 112, name: 'Tessa Kim', eliminated: true };

const MOCK_CASTAWAYS: CastawayResponse[] = [
  {
    id: 101,
    name: 'Kai Moreno',
    teamId: 1,
    teamName: 'Amie',
    allTeamIds: ALL_TEAM_IDS,
    points: 26,
    advantages: [
      { textBefore: 'Holding', name: 'Idol', textAfter: 'since episode 3', held: true },
      { textBefore: 'Used', name: 'Extra vote', textAfter: 'in episode 6', held: false },
    ],
    stints: [
      {
        tribe: LAGI,
        firstEpisode: 6,
        lastEpisode: 7,
        tribemates: [PRIYA, SAM, ROSA, OLLIE, JUN, THEO],
        episodes: [
          {
            number: 7,
            events: [
              { text: 'Won individual immunity', points: 4 },
              { text: 'Voted out', castaway: THEO, points: 1 },
            ],
          },
          { number: 6, events: [{ text: 'Merged into Lagi' }] },
        ],
      },
      {
        tribe: KALO,
        firstEpisode: 1,
        lastEpisode: 5,
        tribemates: [ROSA, JUN, BEN, TESSA],
        episodes: [
          {
            number: 5,
            events: [{ text: 'Won team immunity', points: 2 }, { text: 'Found ◆ Extra vote', points: 2 }],
          },
          { number: 3, events: [{ text: 'Found ◆ Idol', points: 2 }] },
        ],
      },
    ],
  },
  {
    id: 105,
    name: 'Theo Park',
    placement: '7th out',
    teamId: 1,
    teamName: 'Amie',
    allTeamIds: ALL_TEAM_IDS,
    points: 14,
    advantages: [],
    stints: [
      {
        tribe: LAGI,
        firstEpisode: 6,
        lastEpisode: 7,
        tribemates: [KAI, PRIYA, SAM, ROSA, OLLIE, JUN],
        episodes: [
          {
            number: 7,
            events: [
              { text: 'Voted out (5–2)', points: 0 },
              { text: 'Voted for', castaway: PRIYA, points: -1 },
            ],
          },
          { number: 6, events: [{ text: 'Merged into Lagi' }] },
        ],
      },
      {
        tribe: VATU,
        firstEpisode: 1,
        lastEpisode: 5,
        tribemates: [PRIYA, SAM, OLLIE, MARA],
        episodes: [{ number: 4, events: [{ text: 'Voted out', castaway: MARA, points: 1 }] }],
      },
    ],
  },
];
