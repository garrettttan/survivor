import type { Episode } from 'shared/home';

export interface AdminHomeResponse {
  seasonNumber: number;
  /** Newest first. */
  episodes: Episode[];
}
