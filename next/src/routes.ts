import type { GameEventPayload } from 'shared/game-event';

export function getCastawayHref(castawayId: number): string {
  return `/castaways/${castawayId}`;
}

export function getEpisodeHref(episodeId: number): string {
  return `/episodes/${episodeId}`;
}

export function getAdminEpisodeHref(episodeId: number): string {
  return `/admin/episodes/${episodeId}`;
}

// `position` is where the event goes among the episode's events: 0 is first
export function getNewEventHref(
  episodeId: number,
  eventType: GameEventPayload['eventType'],
  position: number,
): string {
  return `${getAdminEpisodeHref(episodeId)}/events/new?type=${eventType}&position=${position}`;
}

// The team's sheet, open over the home page or the page at `pageHref`
export function getTeamHref(teamId: number, pageHref = '/'): string {
  return `${pageHref}?team=${teamId}`;
}

// Undefined when the URL has no team's sheet open
export function getOpenTeamId(searchParams: URLSearchParams): number | undefined {
  const teamId = searchParams.get('team');
  return teamId === null ? undefined : Number(teamId);
}
