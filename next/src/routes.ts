const CASTAWAY_PREFIX = '#castaway-';

export function getCastawayHref(castawayId: number): string {
  return `${CASTAWAY_PREFIX}${castawayId}`;
}

export function getTeamHref(teamId: number): string {
  return `#team-${teamId}`;
}

// Undefined when the hash isn't a castaway's
export function getCastawayIdFromHash(hash: string): number | undefined {
  if (!hash.startsWith(CASTAWAY_PREFIX)) return undefined;
  return Number(hash.slice(CASTAWAY_PREFIX.length));
}
