export interface TeamStanding {
  name: string;
  rank: number;
  /** Ranks moved since the last episode: positive is up, negative is down. */
  ranksGained: number;
  activeCount: number;
  memberCount: number;
  points: number;
}

export interface Episode {
  number: number;
  title: string;
  events: string[];
}

export interface TeamProgress {
  teamName: string;
  points: number[];
  ranks: number[];
}

export interface Castaway {
  name: string;
  /** An advantage held or when they went out, e.g. "◆ Idol" or "6th out". */
  note?: string;
  /** `color` is "#rrggbb", from the season's buff. */
  tribe: { name: string; color: string };
  eliminated: boolean;
  teamName: string;
  points: number;
}

export interface HomeResponse {
  seasonNumber: number;
  standings: TeamStanding[];
  episodes: Episode[];
  chart: TeamProgress[];
  /** Highest points first. */
  castaways: Castaway[];
}

const MOCK_TEAM_STANDINGS: TeamStanding[] = [
  { name: 'Amie', rank: 1, ranksGained: 0, activeCount: 3, memberCount: 5, points: 79 },
  { name: 'Bea', rank: 2, ranksGained: 0, activeCount: 4, memberCount: 5, points: 75 },
  { name: 'Elliot', rank: 3, ranksGained: 1, activeCount: 3, memberCount: 5, points: 64 },
  { name: 'Carlos', rank: 4, ranksGained: -1, activeCount: 2, memberCount: 5, points: 62 },
  { name: 'Andrew', rank: 5, ranksGained: 1, activeCount: 2, memberCount: 5, points: 51 },
  { name: 'Fiona', rank: 6, ranksGained: -1, activeCount: 2, memberCount: 5, points: 48 },
  { name: 'Dana', rank: 7, ranksGained: 0, activeCount: 1, memberCount: 5, points: 38 },
];

const MOCK_EPISODES: Episode[] = [
  { number: 10, title: 'The Tide Turns', events: ['Nina Cole voted out', 'Bea scored most'] },
  { number: 9, title: 'Blood in the Water', events: ['Caleb Stone voted out', 'Iris Vance won immunity'] },
  { number: 8, title: 'No Good Deed', events: ['Ruth Abara voted out', 'Bea scored most'] },
  { number: 7, title: 'Heavy Is the Head That Wears the Crown', events: ['Theo Park voted out', 'Amie scored most'] },
  { number: 6, title: 'A Tribe Called Merge', events: ['Lena Cho voted out', 'Tribes merged into Lagi'] },
  { number: 5, title: 'Double or Nothing', events: ['Mara Bell voted out', 'Kalo won immunity'] },
  { number: 4, title: 'Trust Falls', events: ['Owen Reyes voted out', 'Bea scored most'] },
  { number: 3, title: 'Smoke on the Water', events: ['Priya Nair voted out', 'Kalo won immunity'] },
  { number: 2, title: 'The Idol Rumor', events: ['Grant Willis voted out', 'Carlos scored most'] },
  { number: 1, title: 'Welcome to the Jungle', events: ['June Abbott voted out', 'Kalo won immunity'] },
];

const MOCK_CHART_DATA = [
  {
    teamName: 'Amie',
    points: [5, 10, 19, 31, 40, 52, 61, 66, 74, 79],
    ranks: [4, 4, 2, 1, 1, 1, 1, 1, 1, 1],
  },
  {
    teamName: 'Bea',
    points: [8, 12, 18, 26, 36, 43, 48, 57, 63, 75],
    ranks: [2, 2, 3, 3, 2, 3, 2, 2, 2, 2],
  },
  {
    teamName: 'Carlos',
    points: [9, 15, 22, 29, 35, 44, 45, 49, 58, 62],
    ranks: [1, 1, 1, 2, 3, 2, 3, 3, 3, 4],
  },
  {
    teamName: 'Andrew',
    points: [2, 6, 9, 13, 20, 26, 32, 36, 45, 51],
    ranks: [7, 7, 7, 7, 7, 7, 6, 6, 6, 5],
  },
  {
    teamName: 'Dana',
    points: [3, 8, 12, 17, 21, 27, 28, 31, 33, 38],
    ranks: [6, 5, 6, 6, 6, 6, 7, 7, 7, 7],
  },
  {
    teamName: 'Elliot',
    points: [6, 11, 16, 22, 30, 34, 41, 47, 55, 64],
    ranks: [3, 3, 4, 4, 4, 4, 4, 4, 4, 3],
  },
  {
    teamName: 'Fiona',
    points: [4, 7, 14, 19, 23, 29, 35, 40, 46, 48],
    ranks: [5, 6, 5, 5, 5, 5, 5, 5, 5, 6],
  },
];

const LAGI = { name: 'Lagi', color: '#1f7a5a' };
const VATU = { name: 'Vatu', color: '#b83a2d' };

const MOCK_CASTAWAYS: Castaway[] = [
  { name: 'Kai Moreno', note: '◆ Idol', tribe: LAGI, eliminated: false, teamName: 'Amie', points: 26 },
  { name: 'Priya Das', tribe: LAGI, eliminated: false, teamName: 'Bea', points: 24 },
  { name: 'Sam Reyes', note: '◆ Extra vote', tribe: LAGI, eliminated: false, teamName: 'Carlos', points: 19 },
  { name: 'Iris Vance', tribe: LAGI, eliminated: false, teamName: 'Elliot', points: 17 },
  { name: 'Theo Park', note: '7th out', tribe: LAGI, eliminated: true, teamName: 'Amie', points: 14 },
  { name: 'Nina Cole', note: '10th out', tribe: LAGI, eliminated: true, teamName: 'Dana', points: 11 },
  { name: 'Mara Bell', note: '5th out', tribe: VATU, eliminated: true, teamName: 'Amie', points: -9 },
];

const MOCK_RESPONSE: HomeResponse = {
  seasonNumber: 51,
  standings: MOCK_TEAM_STANDINGS,
  episodes: MOCK_EPISODES,
  chart: MOCK_CHART_DATA,
  castaways: MOCK_CASTAWAYS,
};

// Mocked until there's a backend to call. Async already, so callers won't change when it becomes a real request.
export async function fetchHome(): Promise<HomeResponse> {
  return MOCK_RESPONSE;
}
