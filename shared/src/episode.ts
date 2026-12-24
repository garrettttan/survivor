import type { CastawayRef } from 'shared/castaway';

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
