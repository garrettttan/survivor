import { fetchHome } from './home';

export interface EpisodeResponse {
  id: number;
  number: number;
  title: string;
  /** "YYYY-MM-DD" */
  airDate: string;
  /** Such as "Theo Park voted out 5–2". */
  headlines: string[];
  /** Points scored in this episode, highest first. */
  teams: { id: number; name: string; points: number }[];
}

// Only episode 7 has its own mock headlines. The rest use the home page's.
const MOCK_HEADLINES: Record<number, string[] | undefined> = {
  207: ['Kai Moreno won immunity', 'Theo Park voted out 5–2'],
};

// Mocked until there's a backend to call, like fetchHome. Built on its data so the two pages agree. Null when there
// is no such episode.
export async function fetchEpisode(id: number): Promise<EpisodeResponse | null> {
  const { episodes, chart } = await fetchHome();
  const episode = episodes.find(e => e.id === id);
  if (!episode) return null;

  const { number, title, events } = episode;
  return {
    id,
    number,
    title,
    airDate: new Date(Date.UTC(2026, 8, 25 + 7 * (number - 1))).toISOString().slice(0, 10),   // weekly from Sep 25
    headlines: MOCK_HEADLINES[id] ?? events,
    teams: chart
      .map(({ teamId, teamName, episodePoints }) => ({ id: teamId, name: teamName, points: episodePoints[number - 1] }))
      .sort((a, b) => b.points - a.points),
  };
}
