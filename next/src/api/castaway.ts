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

export interface CastawayRef {
  id: number;
  name: string;
  eliminated: boolean;
}

export interface CastawayEvent {
  /** Such as "Won team immunity", or "Voted out" when `castaway` completes it. */
  text: string;
  castaway?: CastawayRef;
  /** Left out for events that aren't scored, such as a merge. */
  points?: number;
}

/** An unbroken run of episodes on one tribe. */
export interface TribeStint {
  /** `color` is "#rrggbb", from the season's buff. */
  tribe: { name: string; color: string };
  firstEpisode: number;
  lastEpisode: number;
  tribemates: CastawayRef[];
  /** Newest first. Episodes where nothing happened to the castaway are left out. */
  episodes: { number: number; events: CastawayEvent[] }[];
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
  /** Newest first. */
  stints: TribeStint[];
}

const ALL_TEAM_IDS = [1, 2, 3, 4, 5, 6, 7];

const LAGI = { name: 'Lagi', color: '#1f7a5a' };
const KALO = { name: 'Kalo', color: '#c9931a' };
const VATU = { name: 'Vatu', color: '#b83a2d' };

// IDs match fetchHome's for the castaways it has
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

// Mocked until there's a backend to call, like fetchHome. Null when there is no such castaway.
export async function fetchCastaway(id: number): Promise<CastawayResponse | null> {
  return MOCK_CASTAWAYS.find(castaway => castaway.id === id) ?? null;
}
