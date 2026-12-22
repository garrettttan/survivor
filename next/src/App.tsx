import { useEffect, useState } from 'react';
import { fetchHome, type HomeResponse, type TeamStanding } from './api/home';
import { EpisodeList } from './components/episode-list/EpisodeList';
import { SeasonChart } from './components/season-chart/SeasonChart';
import { StandingsTable, type StandingsTableRow } from './components/standings-table/StandingsTable';
import './styles/tokens.css';
import './App.css';

const TEAM_COLOR_COUNT = 10;   // --color-player-1 to --color-player-10

function toStandingsTableRows(standings: TeamStanding[], teamColors: Record<string, string>): StandingsTableRow[] {
  return standings.map(({ name, ...rest }) => ({
    ...rest,
    teamName: { name, color: teamColors[name] },
    href: `#team-${encodeURIComponent(name)}`,
  }));
}

export function App() {
  const [homeData, setHomeData] = useState<HomeResponse>();

  useEffect(() => {
    fetchHome().then(setHomeData);
  }, []);

  // Colors go out in alphabetical order, not by rank, so a team keeps its color as the standings change
  const teamColors: Record<string, string> = {};
  if (homeData) {
    const teamNames = homeData.standings.map(standing => standing.name).sort();
    teamNames.forEach((name, index) => {
      teamColors[name] = `var(--color-player-${(index % TEAM_COLOR_COUNT) + 1})`;
    });
  }

  return (
    <main className="page">
      <section aria-labelledby="standings-heading" className="page-section">
        <h2 id="standings-heading" className="page-section-heading">Standings</h2>
        {homeData && <StandingsTable rows={toStandingsTableRows(homeData.standings, teamColors)} />}
      </section>
      <section aria-labelledby="episodes-heading" className="page-section">
        <h2 id="episodes-heading" className="page-section-heading">Episodes</h2>
        {homeData && <EpisodeList episodes={homeData.episodes} />}
      </section>
      <section aria-labelledby="season-progress-heading" className="page-section">
        <h2 id="season-progress-heading" className="page-section-heading">Season Progress</h2>
        {homeData && (
          <SeasonChart
            metric="points"
            series={homeData.chart.map(({ teamName, points }) => ({
              name: teamName,
              color: teamColors[teamName],
              values: points,
            }))}
            episodeLabels={homeData.episodes.map((_, i) => `Ep ${i + 1}`)}
          />
        )}
      </section>
    </main>
  );
}
