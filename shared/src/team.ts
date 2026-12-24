export interface TeamCastaway {
  id: number;
  name: string;
  /** An advantage held or when they went out, e.g. "◆ Idol" or "6th out". */
  note?: string;
  eliminated: boolean;
  points: number;
}

export interface TeamResponse {
  id: number;
  name: string;
  /** Every team in the season, because a team's color depends on the others. */
  allTeamIds: number[];
  rank: number;
  points: number;
  /** In any order. */
  roster: TeamCastaway[];
  /** The castaway they picked to win, who can be on another team. */
  winnerPick?: TeamCastaway;
  /** Points scored in each episode, oldest first. Not running totals. */
  episodePoints: number[];
}
