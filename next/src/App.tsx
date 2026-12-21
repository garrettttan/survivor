import { useEffect, useState } from 'react';
import { fetchHome, type Episode, type TeamStanding } from './api/home';
import { EpisodeList } from './components/episode-list/EpisodeList';
import { StandingsTable, type StandingsTableRow } from './components/standings-table/StandingsTable';
import './styles/tokens.css';
import './App.css';

const PLAYER_COLOR_COUNT = 7;   // --color-player-1 to --color-player-7

// Colors go out in alphabetical order, not by rank, so a team keeps its color as the standings change
function toStandingsTableRows(standings: TeamStanding[]): StandingsTableRow[] {
  const names = standings.map(standing => standing.name).sort();
  return standings.map(({ name, ...rest }) => ({
    ...rest,
    teamName: { name, color: `var(--color-player-${(names.indexOf(name) % PLAYER_COLOR_COUNT) + 1})` },
    href: `#team-${encodeURIComponent(name)}`,
  }));
}

export function App() {
  const [standings, setStandings] = useState<TeamStanding[]>();
  const [episodes, setEpisodes] = useState<Episode[]>();

  useEffect(() => {
    fetchHome().then(({ standings, episodes }) => {
      setStandings(standings);
      setEpisodes(episodes);
    });
  }, []);

  return (
    <main className="page">
      <section aria-labelledby="standings-heading" className="page-section">
        <h2 id="standings-heading" className="page-section-heading">Standings</h2>
        {standings && <StandingsTable rows={toStandingsTableRows(standings)} />}
      </section>
      <section aria-labelledby="episodes-heading" className="page-section">
        <h2 id="episodes-heading" className="page-section-heading">Episodes</h2>
        {episodes && <EpisodeList episodes={episodes} />}
      </section>
    </main>
  );
}
