export interface Standing {
  name: string;
  rank: number;
  /** Ranks moved since the last episode: positive is up, negative is down. */
  ranksGained: number;
  activeCount: number;
  memberCount: number;
  points: number;
}

const mockStandings: Standing[] = [
  { name: 'Amie', rank: 1, ranksGained: 0, activeCount: 3, memberCount: 5, points: 61 },
  { name: 'Bea', rank: 2, ranksGained: 1, activeCount: 4, memberCount: 5, points: 48 },
  { name: 'Carlos', rank: 3, ranksGained: -1, activeCount: 2, memberCount: 5, points: 44 },
  { name: 'Andrew', rank: 4, ranksGained: 1, activeCount: 2, memberCount: 5, points: 32 },
  { name: 'Dana', rank: 5, ranksGained: -1, activeCount: 1, memberCount: 5, points: 27 },
];

// Mocked until there's a backend to call. Async already, so callers won't change when it becomes a real request.
export async function fetchStandings(): Promise<Standing[]> {
  return mockStandings;
}
