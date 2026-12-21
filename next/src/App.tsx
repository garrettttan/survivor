import { useEffect, useState } from 'react';
import { fetchStandings, type Standing } from './api/standings';
import { StandingsTable, type TeamStanding } from './components/standings-table/StandingsTable';
import './styles/tokens.css';
import './App.css';

const PLAYER_COLOR_COUNT = 7;   // --color-player-1 to --color-player-7

// Colors go out in alphabetical order, not by rank, so a team keeps its color as the standings change
function toTeamStandings(standings: Standing[]): TeamStanding[] {
  const names = standings.map(standing => standing.name).sort();
  return standings.map(({ name, ...rest }) => ({
    ...rest,
    teamName: { name, color: `var(--color-player-${(names.indexOf(name) % PLAYER_COLOR_COUNT) + 1})` },
    onClick: () => {},   // nothing to open until the team view is built
  }));
}

export function App() {
  const [standings, setStandings] = useState<Standing[]>();

  useEffect(() => {
    fetchStandings().then(setStandings);
  }, []);

  return (
    <main className="page">
      <section aria-labelledby="standings-heading" className="page-section">
        <h2 id="standings-heading" className="page-section-heading">Standings</h2>
        {standings && <StandingsTable teams={toTeamStandings(standings)} />}
      </section>
    </main>
  );
}
