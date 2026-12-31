export interface TeamStanding {
  id: number;
  name: string;
  rank: number;
  /** Ranks moved since the last episode: positive is up, negative is down. */
  ranksGained: number;
  activeCount: number;
  memberCount: number;
  points: number;
  /** The castaway they picked to win. */
  winnerPickId?: number;
}

export interface Episode {
  id: number;
  number: number;
  title: string;
  events: string[];
}

export interface TeamProgress {
  teamId: number;
  teamName: string;
  /** Points scored in each episode, oldest first. Not running totals. */
  episodePoints: number[];
  /** Standings position after each episode, oldest first. */
  ranks: number[];
}

export interface CastawayStanding {
  id: number;
  name: string;
  /** An advantage held or when they went out, e.g. "◆ Idol" or "6th out". */
  note?: string;
  /** `color` is "#rrggbb", from the season's buff. */
  tribe: { name: string; color: string };
  eliminated: boolean;
  teamId: number;
  teamName: string;
  points: number;
}

export interface HomeResponse {
  seasonNumber: number;
  standings: TeamStanding[];
  episodes: Episode[];
  chart: TeamProgress[];
  /** Highest points first. */
  castaways: CastawayStanding[];
}
