export interface CastawayAdvantage {
  name: string;
  sinceEpisode: number;
  /** Left out while they still hold it. */
  usedInEpisode?: number;
}

export interface CastawayResponse {
  id: number;
  name: string;
  /** Such as "6th out". Left out while they are still in. */
  placement?: string;
  teamId: number;
  teamName: string;
  /** Every team in the season, because a team's color depends on the others. */
  allTeamIds: number[];
  points: number;
  advantages: CastawayAdvantage[];
}

const ALL_TEAM_IDS = [1, 2, 3, 4, 5, 6, 7];

// IDs match fetchHome's
const MOCK_CASTAWAYS: CastawayResponse[] = [
  {
    id: 101,
    name: 'Kai Moreno',
    teamId: 1,
    teamName: 'Amie',
    allTeamIds: ALL_TEAM_IDS,
    points: 26,
    advantages: [{ name: 'Idol', sinceEpisode: 3 }, { name: 'Extra vote', sinceEpisode: 5, usedInEpisode: 6 }],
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
  },
];

// Mocked until there's a backend to call, like fetchHome. Null when there is no such castaway.
export async function fetchCastaway(id: number): Promise<CastawayResponse | null> {
  return MOCK_CASTAWAYS.find(castaway => castaway.id === id) ?? null;
}
