import type { AdminHomeResponse } from 'shared/admin-home';

export async function fetchAdminHome(): Promise<AdminHomeResponse> {
  const response = await fetch('/api/seasons/latest/admin-home');
  // fetch only rejects on network failures, so a 404 or 500 has to be checked for
  if (!response.ok) {
    throw new Error(`Loading admin home failed: ${response.status}`);
  }
  return response.json();
}
