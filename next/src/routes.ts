const CASTAWAY_PREFIX = '#castaway-';
const EPISODE_PREFIX = '#episode-';

export function getCastawayHref(castawayId: number): string {
  return `${CASTAWAY_PREFIX}${castawayId}`;
}

export function getEpisodeHref(episodeId: number): string {
  return `${EPISODE_PREFIX}${episodeId}`;
}

export function getTeamHref(teamId: number): string {
  return `#team-${teamId}`;
}

// Undefined when the hash isn't a castaway's
export function getCastawayIdFromHash(hash: string): number | undefined {
  if (!hash.startsWith(CASTAWAY_PREFIX)) return undefined;
  return Number(hash.slice(CASTAWAY_PREFIX.length));
}

// Undefined when the hash isn't an episode's
export function getEpisodeIdFromHash(hash: string): number | undefined {
  if (!hash.startsWith(EPISODE_PREFIX)) return undefined;
  return Number(hash.slice(EPISODE_PREFIX.length));
}
