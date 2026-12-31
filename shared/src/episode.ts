import type { CastawayRef } from 'shared/castaway';

/** A piece of a sentence. Anything but a string gets its own styling, such as a link or a badge. */
export type TextPart =
  | string
  | { type: 'castaway'; castaway: CastawayRef }
  | { type: 'tribe'; tribe: { name: string; color: string } }
  | { type: 'advantage'; name: string };

export interface OutcomeDisplay {
  text: TextPart[];
  /** Everyone it happened to. */
  castaways?: CastawayRef[];
  /** What each of `castaways` scores. Left out for outcomes that aren't scored, such as a tribe swap. */
  points?: number;
}

/** One in-game event, such as a challenge, and everything that came of it. */
export interface GameEventDisplay {
  label: string;
  outcomes: OutcomeDisplay[];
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
  events: GameEventDisplay[];
  /** Left out for the first episode. */
  previousEpisodeId?: number;
  /** Left out for the latest episode. */
  nextEpisodeId?: number;
}
