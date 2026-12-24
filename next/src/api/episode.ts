import type { EpisodeResponse } from 'shared/episode';

// Null when there is no such episode
export async function fetchEpisode(id: number): Promise<EpisodeResponse | null> {
  const response = await fetch(`/api/episodes/${id}`);
  if (response.status === 404) return null;
  // fetch only rejects on network failures, so other error statuses have to be checked for
  if (!response.ok) {
    throw new Error(`Loading episode failed: ${response.status}`);
  }
  return response.json();
}
