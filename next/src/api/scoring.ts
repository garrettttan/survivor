import type { ScoringCategory } from 'shared/scoring';

export async function fetchScoring(): Promise<ScoringCategory[]> {
  const response = await fetch('/api/seasons/latest/scoring');
  if (!response.ok) {
    throw new Error(`Loading scoring failed: ${response.status}`);
  }
  return response.json();
}
