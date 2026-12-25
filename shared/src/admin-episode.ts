import type { EpisodeResponse } from 'shared/episode';

export type AdminEpisodeResponse = Pick<EpisodeResponse, 'id' | 'number' | 'title' | 'airDate' | 'eventGroups'>;
