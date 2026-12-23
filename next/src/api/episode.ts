import type { CastawayRef } from './castaway';
import { fetchHome } from './home';

export type EpisodeEvent =
  /** Something one castaway did, such as "Won individual immunity". */
  | { type: 'outcome'; text: string; castaway: CastawayRef; points: number }
  /** Everyone who voted for `target`. Each voter scores `pointsEach`. */
  | { type: 'votes'; target: CastawayRef; voters: CastawayRef[]; pointsEach: number };

/** One in-game event, such as a challenge, and everything that came of it. */
export interface EpisodeEventGroup {
  label: string;
  events: EpisodeEvent[];
}

export interface EpisodeResponse {
  id: number;
  number: number;
  title: string;
  /** "YYYY-MM-DD" */
  airDate: string;
  /** Such as "Theo Park voted out 5–2". */
  headlines: string[];
  /** Points scored in this episode, highest first. */
  teams: { id: number; name: string; points: number }[];
  /** In the order they happened. */
  eventGroups: EpisodeEventGroup[];
  /** Left out for the first episode. */
  previousEpisodeId?: number;
  /** Left out for the latest episode. */
  nextEpisodeId?: number;
}

// IDs match fetchCastaway's
const KAI = { id: 101, name: 'Kai Moreno', eliminated: false };
const PRIYA = { id: 102, name: 'Priya Das', eliminated: false };
const SAM = { id: 103, name: 'Sam Reyes', eliminated: false };
const THEO = { id: 105, name: 'Theo Park', eliminated: true };
const ROSA = { id: 108, name: 'Rosa Lind', eliminated: false };
const OLLIE = { id: 109, name: 'Ollie Grant', eliminated: false };
const JUN = { id: 110, name: 'Jun Ito', eliminated: false };

// Only episode 7 has mock events
const MOCK_DETAILS: Record<number, Pick<EpisodeResponse, 'headlines' | 'eventGroups'> | undefined> = {
  207: {
    headlines: ['Kai Moreno won immunity', 'Theo Park voted out 5–2'],
    eventGroups: [
      { label: '◆ Advantage', events: [{ type: 'outcome', text: 'Found ◆ Extra vote', castaway: SAM, points: 2 }] },
      {
        label: 'Immunity & reward challenge',
        events: [
          { type: 'outcome', text: 'Won individual immunity', castaway: KAI, points: 4 },
          { type: 'outcome', text: 'Won individual reward', castaway: PRIYA, points: 3 },
        ],
      },
      {
        label: 'Tribal Council',
        events: [
          { type: 'votes', target: THEO, voters: [KAI, ROSA, PRIYA, SAM, OLLIE], pointsEach: 1 },
          { type: 'votes', target: PRIYA, voters: [THEO, JUN], pointsEach: -1 },
        ],
      },
      { label: 'Camp moment', events: [{ type: 'outcome', text: 'Cried on camera', castaway: JUN, points: -1 }] },
    ],
  },
};

// Mocked until there's a backend to call, like fetchHome. Built on its data so the two pages agree. Null when there
// is no such episode.
export async function fetchEpisode(id: number): Promise<EpisodeResponse | null> {
  const { episodes, chart } = await fetchHome();
  const episode = episodes.find(e => e.id === id);
  if (!episode) return null;

  const { number, title, events } = episode;
  return {
    id,
    number,
    title,
    airDate: new Date(Date.UTC(2026, 8, 25 + 7 * (number - 1))).toISOString().slice(0, 10),   // weekly from Sep 25
    headlines: events,
    eventGroups: [],
    ...MOCK_DETAILS[id],
    teams: chart
      .map(({ teamId, teamName, episodePoints }) => ({ id: teamId, name: teamName, points: episodePoints[number - 1] }))
      .sort((a, b) => b.points - a.points),
    previousEpisodeId: episodes.find(e => e.number === number - 1)?.id,
    nextEpisodeId: episodes.find(e => e.number === number + 1)?.id,
  };
}
