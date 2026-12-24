export function getCastawayHref(castawayId: number): string {
  return `/castaways/${castawayId}`;
}

export function getEpisodeHref(episodeId: number): string {
  return `/episodes/${episodeId}`;
}

// The home page with the team's sheet open
export function getTeamHref(teamId: number): string {
  return `/#team-${teamId}`;
}
