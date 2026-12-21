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

export interface HomeResponse {
  standings: TeamStanding[];
  episodes: Episode[];
}

const MOCK_TEAM_STANDINGS: TeamStanding[] = [
  { name: 'Amie', rank: 1, ranksGained: 0, activeCount: 3, memberCount: 5, points: 61 },
  { name: 'Bea', rank: 2, ranksGained: 1, activeCount: 4, memberCount: 5, points: 48 },
  { name: 'Carlos', rank: 3, ranksGained: -1, activeCount: 2, memberCount: 5, points: 44 },
  { name: 'Andrew', rank: 4, ranksGained: 1, activeCount: 2, memberCount: 5, points: 32 },
  { name: 'Dana', rank: 5, ranksGained: -1, activeCount: 1, memberCount: 5, points: 27 },
];

const MOCK_EPISODES: Episode[] = [
  { number: 7, title: 'Heavy Is the Head That Wears the Crown', events: ['Theo Park voted out', 'Amie scored most'] },
  { number: 6, title: 'A Tribe Called Merge', events: ['Lena Cho voted out', 'Tribes merged into Lagi'] },
  { number: 5, title: 'Double or Nothing', events: ['Mara Bell voted out', 'Kalo won immunity'] },
  { number: 4, title: 'Trust Falls', events: ['Owen Reyes voted out', 'Bea scored most'] },
  { number: 3, title: 'Smoke on the Water', events: ['Priya Nair voted out', 'Kalo won immunity'] },
  { number: 2, title: 'The Idol Rumor', events: ['Grant Willis voted out', 'Carlos scored most'] },
  { number: 1, title: 'Welcome to the Jungle', events: ['June Abbott voted out', 'Kalo won immunity'] },
];

const MOCK_RESPONSE: HomeResponse = {
  standings: MOCK_TEAM_STANDINGS,
  episodes: MOCK_EPISODES,
};

// Mocked until there's a backend to call. Async already, so callers won't change when it becomes a real request.
export async function fetchHome(): Promise<HomeResponse> {
  return MOCK_RESPONSE;
}
