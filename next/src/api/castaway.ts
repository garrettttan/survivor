/** A sentence such as "Holding ◆ Idol since episode 3", split around the name so the name can be styled. */
export interface CastawayAdvantage {
  /** Such as "Holding" or "Used". */
  textBefore: string;
  name: string;
  /** Such as "since episode 3". */
  textAfter: string;
  /** Whether they still have it. */
  held: boolean;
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
    advantages: [
      { textBefore: 'Holding', name: 'Idol', textAfter: 'since episode 3', held: true },
      { textBefore: 'Used', name: 'Extra vote', textAfter: 'in episode 6', held: false },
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
  },
];

// Mocked until there's a backend to call, like fetchHome. Null when there is no such castaway.
export async function fetchCastaway(id: number): Promise<CastawayResponse | null> {
  return MOCK_CASTAWAYS.find(castaway => castaway.id === id) ?? null;
}
