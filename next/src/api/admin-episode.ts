import type { AdminEpisodeResponse } from 'shared/admin-episode';

// Null when there is no such episode
export async function fetchAdminEpisode(id: number): Promise<AdminEpisodeResponse | null> {
  const response = await fetch(`/api/admin/episodes/${id}`);
  if (response.status === 404) return null;
  // fetch only rejects on network failures, so other error statuses have to be checked for
  if (!response.ok) {
    throw new Error(`Loading admin episode failed: ${response.status}`);
  }
  return response.json();
}
