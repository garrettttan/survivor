import type { CastawayRef } from 'shared/castaway';
import type { Tribe } from 'shared/tribe';

/** The game at one point in an episode, for the admin event forms. */
export interface GameStateResponse {
  tribes: Tribe[];
  castaways: CastawayRef[];
  advantages: AdvantageRef[];
}

export interface AdvantageRef {
  id: string;
  /** Unique within the season, such as "Hidden immunity idol (Kele)". */
  name: string;
  /** Null once it's played or expired. */
  holderId: number | null;
}
