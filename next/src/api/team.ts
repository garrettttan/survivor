import type { TeamResponse } from 'shared/team';

/** Null when there is no such team. */
export async function fetchTeam(id: number): Promise<TeamResponse | null> {
  const response = await fetch(`/api/teams/${id}`);
  if (response.status === 404) return null;
  // fetch only rejects on network failures, so other error statuses have to be checked for
  if (!response.ok) {
    throw new Error(`Loading team failed: ${response.status}`);
  }
  return response.json();
}
