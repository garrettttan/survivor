import type { CastawayStanding } from 'shared/home';

export interface TeamResponse {
  id: number;
  name: string;
  /** Every team in the season, because a team's color depends on the others. */
  allTeamIds: number[];
  rank: number;
  points: number;
  /** In any order. */
  roster: CastawayStanding[];
  /** The castaway they picked to win, who can be on another team. */
  winnerPick?: CastawayStanding;
  /** Points scored in each episode, oldest first. Not running totals. */
  episodePoints: number[];
}
