import type { CastawayResponse } from 'shared/castaway';

/** Null when there is no such castaway. */
export async function fetchCastaway(id: number): Promise<CastawayResponse | null> {
  const response = await fetch(`/api/castaways/${id}`);
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Loading castaway failed: ${response.status}`);
  }
  return response.json();
}
