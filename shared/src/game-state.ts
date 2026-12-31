import type { CastawayOption } from 'shared/castaway';
import type { Tribe } from 'shared/tribe';

/** The game at one point in an episode, for the admin event forms. */
export interface GameStateResponse {
  tribes: Tribe[];
  castaways: CastawayOption[];
}
