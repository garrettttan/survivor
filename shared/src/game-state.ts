/** The game at one point in an episode, for the admin event forms. */
export interface GameStateResponse {
  /** `color` is "#rrggbb", from the season's buff. */
  tribes: { id: number; name: string; color: string }[];
  castaways: { id: number; name: string }[];
}
