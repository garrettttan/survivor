import type { GameStateResponse } from 'shared/game-state';

// The game at the start of the episode
export async function fetchGameState(episodeId: number): Promise<GameStateResponse> {
  const response = await fetch(`/api/admin/episodes/${episodeId}/game-state`);
  // fetch only rejects on network failures, so a 404 or 500 has to be checked for
  if (!response.ok) {
    throw new Error(`Loading game state failed: ${response.status}`);
  }
  return response.json();
}
