import type { NewEventRequest, ValidateEventResponse } from 'shared/admin-event';

export async function validateEvent(episodeId: number, newEvent: NewEventRequest): Promise<ValidateEventResponse> {
  const response = await fetch(`/api/admin/episodes/${episodeId}/events/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newEvent),
  });
  // fetch only rejects on network failures, so error statuses have to be checked for
  if (!response.ok) {
    throw new Error(`Validating event failed: ${response.status}`);
  }
  return response.json();
}
