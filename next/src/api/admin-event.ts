import type { NewEventRequest, ValidateEventResponse } from 'shared/admin-event';

// Returns the server's reasons the event can't be saved, ready to show. Empty once it's saved.
export async function saveEvent(episodeId: number, newEvent: NewEventRequest): Promise<string[]> {
  const response = await fetch(`/api/admin/episodes/${episodeId}/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newEvent),
  });
  // The event breaks a game rule. The body has the same shape as when validating.
  if (response.status === 422) {
    const { errors }: ValidateEventResponse = await response.json();
    return errors;
  }
  // fetch only rejects on network failures, so other error statuses have to be checked for
  if (!response.ok) {
    throw new Error(`Saving event failed: ${response.status}`);
  }
  return [];
}
