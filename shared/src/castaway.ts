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

/** Just enough to name and link to a castaway. For their points, tribe and team, use `CastawayStanding`. */
export interface CastawayRef {
  id: number;
  /** Unique within the season, such as "Kai M." */
  shortName: string;
  eliminated: boolean;
}

/** A castaway to choose in the admin forms. */
export interface CastawayOption {
  id: number;
  /** Unique within the season, such as "Kai M." */
  shortName: string;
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
