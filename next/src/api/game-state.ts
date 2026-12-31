import type { GameStateResponse } from 'shared/game-state';

// The game just before `position` among the episode's events: 0 is the start of the episode
export async function fetchGameState(episodeId: number, position: number): Promise<GameStateResponse> {
  const response = await fetch(`/api/admin/episodes/${episodeId}/game-state?position=${position}`);
  // fetch only rejects on network failures, so a 404 or 500 has to be checked for
  if (!response.ok) {
    throw new Error(`Loading game state failed: ${response.status}`);
  }
  return response.json();
}
