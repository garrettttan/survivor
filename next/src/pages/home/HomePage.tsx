import { useEffect, useState } from 'react';
import type { HomeResponse, TeamStanding } from 'shared/home';
import type { ScoringCategory } from 'shared/scoring';
import { fetchHome } from '../../api/home';
import { fetchScoring } from '../../api/scoring';
import { getDefaultSort, sortCastaways } from '../../castaway-sort';
import { CastawaySortSheet } from '../../components/castaway-sort-sheet/CastawaySortSheet';
import { CastawaysTable } from '../../components/castaways-table/CastawaysTable';
import { EpisodeList } from '../../components/episode-list/EpisodeList';
import { ScoringSheet } from '../../components/scoring-sheet/ScoringSheet';
import { SeasonChart } from '../../components/season-chart/SeasonChart';
import { StandingsTable, type StandingsTableRow } from '../../components/standings-table/StandingsTable';
import { TeamSheet } from '../../components/team-sheet/TeamSheet';
import { Button, Switcher } from '../../components/ui';
import { getCastawayHref, getEpisodeHref, getTeamHref } from '../../routes';
import { getTeamColors } from '../../team-colors';
import './HomePage.css';

const COLLAPSED_CASTAWAY_COUNT = 5;

// Points scored in each episode to the running total after each one
function toRunningTotals(episodePoints: number[]): number[] {
  let total = 0;
  return episodePoints.map(points => total += points);
}

function toStandingsTableRows(standings: TeamStanding[], teamColors: Record<number, string>): StandingsTableRow[] {
  return standings.map(({ id, name, ...rest }) => ({
    ...rest,
    id,
    teamName: { name, color: teamColors[id] },
    href: getTeamHref(id),
  }));
}

export function HomePage() {
  const [chartMetric, setChartMetric] = useState<'points' | 'rank'>('points');
  const [castawayFilter, setCastawayFilter] = useState<'everyone' | 'still-in'>('everyone');
  const [castawaySort, setCastawaySort] = useState(getDefaultSort('points'));
  const [sortOpen, setSortOpen] = useState(false);
  const [homeData, setHomeData] = useState<HomeResponse>();
  const [scoring, setScoring] = useState<ScoringCategory[]>();
  const [scoringOpen, setScoringOpen] = useState(false);
  const [hash, setHash] = useState(window.location.hash);

  useEffect(() => {
    fetchHome().then(setHomeData);
  }, []);

  // The standings rows are links to #team-..., so the URL decides which team's sheet is open
  useEffect(() => {
    const updateHash = () => setHash(window.location.hash);
    window.addEventListener('hashchange', updateHash);
    return () => window.removeEventListener('hashchange', updateHash);
  }, []);

  const openScoringSheet = () => {
    setScoringOpen(true);
    // Kept after the first open, because the rules don't change while the page is open
    if (!scoring) fetchScoring().then(setScoring);
  };

  const closeTeamSheet = () => {
    // Assigning an empty location.hash would scroll the page to the top. replaceState fires no hashchange.
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    setHash('');
  };

  if (!homeData) {
    return (
      <main className="page">
        <h1>Loading</h1>
      </main>
    );
  }

  const teamColors = getTeamColors(homeData.standings.map(({ id }) => id));

  const castaways = sortCastaways(
    homeData.castaways.filter(({ eliminated }) => castawayFilter === 'everyone' || !eliminated),
    castawaySort,
  );

  const openTeam = homeData.standings.find(({ id }) => getTeamHref(id) === hash);

  // Written inline because Vite only bundles the logos if it can see the path pattern inside new URL()
  const logoUrl = new URL(`../../../../logos/${homeData.seasonNumber}.png`, import.meta.url).href;

  return (
    <main className="page">
      <header className="page-header">
        <img src={logoUrl} alt={`Survivor ${homeData.seasonNumber}`} className="page-logo" />
      </header>
      <section aria-labelledby="standings-heading" className="page-section">
        <h2 id="standings-heading" className="page-section-heading">Standings</h2>
        <StandingsTable rows={toStandingsTableRows(homeData.standings, teamColors)} />
      </section>
      <section aria-labelledby="episodes-heading" className="page-section">
        <h2 id="episodes-heading" className="page-section-heading">Episodes</h2>
        <EpisodeList episodes={homeData.episodes.map(episode => ({ ...episode, href: getEpisodeHref(episode.id) }))} />
      </section>
      <section aria-labelledby="season-progress-heading" className="page-section">
        <h2 id="season-progress-heading" className="page-section-heading">Season progress</h2>
        <div className="page-controls">
          <Switcher
            aria-label="Chart metric"
            options={[{ value: 'points', label: 'Points' }, { value: 'rank', label: 'Rank' }]}
            value={chartMetric}
            onChange={setChartMetric}
          />
        </div>
        <SeasonChart
          metric={chartMetric}
          series={homeData.chart.map(({ teamId, teamName, episodePoints, ranks }) => ({
            id: teamId,
            name: teamName,
            color: teamColors[teamId],
            values: chartMetric === 'points' ? toRunningTotals(episodePoints) : ranks,
          }))}
          episodeLabels={homeData.episodes.map((_, i) => `Ep ${i + 1}`)}
        />
      </section>
      <section aria-labelledby="castaways-heading" className="page-section">
        <h2 id="castaways-heading" className="page-section-heading">Castaways</h2>
        <div className="page-controls">
          <Switcher
            aria-label="Filter castaways"
            options={[{ value: 'everyone', label: 'Everyone' }, { value: 'still-in', label: 'Still in' }]}
            value={castawayFilter}
            onChange={setCastawayFilter}
          />
          <Button variant="ground" icon="sort" aria-label="Sort castaways" onClick={() => setSortOpen(true)} />
        </div>
        <CastawaysTable
          castaways={castaways.map(({ teamName, ...rest }) => ({
            ...rest,
            teamName: { name: teamName, color: teamColors[rest.teamId] },
            href: getCastawayHref(rest.id),
          }))}
          collapsedCount={COLLAPSED_CASTAWAY_COUNT}
        />
      </section>
      <footer className="page-footer">
        <Button variant="ground" label="Scoring rules" onClick={openScoringSheet} />
        {/* Does nothing until the season picker is built */}
        <Button variant="ground" label={`Season ${homeData.seasonNumber}`} icon="chevron-down" />
      </footer>
      {sortOpen && (
        <CastawaySortSheet sort={castawaySort} onChange={setCastawaySort} onClose={() => setSortOpen(false)} />
      )}
      {scoringOpen && scoring && <ScoringSheet categories={scoring} onClose={() => setScoringOpen(false)} />}
      {openTeam && (
        <TeamSheet
          key={openTeam.id}
          teamName={{ name: openTeam.name, color: teamColors[openTeam.id] }}
          rank={openTeam.rank}
          points={openTeam.points}
          roster={homeData.castaways.filter(({ teamId }) => teamId === openTeam.id)}
          winnerPick={homeData.castaways.find(({ id }) => id === openTeam.winnerPickId)}
          episodePoints={homeData.chart.find(({ teamId }) => teamId === openTeam.id)?.episodePoints ?? []}
          onClose={closeTeamSheet}
        />
      )}
    </main>
  );
}
