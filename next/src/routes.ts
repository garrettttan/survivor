export function getCastawayHref(castawayId: number): string {
  return `/castaways/${castawayId}`;
}

export function getEpisodeHref(episodeId: number): string {
  return `/episodes/${episodeId}`;
}

export function getAdminEpisodeHref(episodeId: number): string {
  return `/admin/episodes/${episodeId}`;
}

export function getNewTribeChangeHref(episodeId: number): string {
  return `${getAdminEpisodeHref(episodeId)}/tribe-change/new`;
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
