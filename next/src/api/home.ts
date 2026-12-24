import type { HomeResponse } from 'shared/home';

export async function fetchHome(): Promise<HomeResponse> {
  const response = await fetch('/api/seasons/latest/home');
  // fetch only rejects on network failures, so a 404 or 500 has to be checked for
  if (!response.ok) {
    throw new Error(`Loading home failed: ${response.status}`);
  }
  return response.json();
}
