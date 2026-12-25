// Returns the server's reasons the event can't be saved, ready to show. Empty once it's saved.
// Mocked until there's an endpoint to save events, so it always fails and doesn't take the event yet.
export async function saveEvent(): Promise<string[]> {
  return ['First error from the server', 'Second error from the server'];
}
