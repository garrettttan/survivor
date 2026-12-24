const CASTAWAY_PREFIX = '#castaway-';
// Vite's base path, because the app isn't at the root of the domain on GitHub Pages or the dev server
const HOME_PATH = import.meta.env.BASE_URL;
const EPISODE_PREFIX = `${HOME_PATH}episodes/`;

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

// Undefined when the path isn't an episode's
export function getEpisodeIdFromPath(path: string): number | undefined {
  if (!path.startsWith(EPISODE_PREFIX)) return undefined;
  // parseInt rather than Number, so a trailing slash is allowed
  return parseInt(path.slice(EPISODE_PREFIX.length), 10);
}

// Goes to an href from this file without reloading the page
export function navigate(href: string): void {
  // Hash hrefs are resolved against the home path, or they would be added to the end of an episode's URL
  window.history.pushState(null, '', new URL(href, window.location.origin + HOME_PATH));
  // pushState fires no event itself, and App listens for popstate to change pages
  window.dispatchEvent(new PopStateEvent('popstate'));
}
