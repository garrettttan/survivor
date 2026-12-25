import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import type { HomeResponse, TeamStanding } from 'shared/home';
import type { ScoringCategory } from 'shared/scoring';
import type { TeamResponse } from 'shared/team';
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
import { getCastawayHref, getEpisodeHref, getOpenTeamId, getTeamHref } from '../../routes';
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

// What the team endpoint would return, so the sheet can open without loading. Undefined when the team isn't here.
function toTeam({ standings, castaways, chart }: HomeResponse, teamId: number): TeamResponse | undefined {
  const standing = standings.find(({ id }) => id === teamId);
  const progress = chart.find(series => series.teamId === teamId);
  if (!standing || !progress) return undefined;

  const { id, name, rank, points, winnerPickId } = standing;
  return {
    id,
    name,
    allTeamIds: standings.map(team => team.id),
    rank,
    points,
    roster: castaways.filter(castaway => castaway.teamId === teamId),
    winnerPick: castaways.find(castaway => castaway.id === winnerPickId),
    episodePoints: progress.episodePoints,
  };
}

export function HomePage() {
  const [chartMetric, setChartMetric] = useState<'points' | 'rank'>('points');
  const [castawayFilter, setCastawayFilter] = useState<'everyone' | 'still-in'>('everyone');
  const [castawaySort, setCastawaySort] = useState(getDefaultSort('points'));
  const [sortOpen, setSortOpen] = useState(false);
  const [homeData, setHomeData] = useState<HomeResponse>();
  const [scoring, setScoring] = useState<ScoringCategory[]>();
  const [scoringOpen, setScoringOpen] = useState(false);
  const { pathname } = useLocation();
  // The standings rows are links to ?team=..., so the URL decides which team's sheet is open
  const openTeamId = getOpenTeamId(useSearchParams()[0]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchHome().then(setHomeData);
  }, []);

  const openScoringSheet = () => {
    setScoringOpen(true);
    // Kept after the first open, because the rules don't change while the page is open
    if (!scoring) fetchScoring().then(setScoring);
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
          <Button variant="secondary-ground" icon="sort" aria-label="Sort castaways" onClick={() => setSortOpen(true)} />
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
        <Button variant="secondary-ground" label="Scoring rules" onClick={openScoringSheet} />
        {/* Does nothing until the season picker is built */}
        <Button variant="secondary-ground" label={`Season ${homeData.seasonNumber}`} icon="chevron-down" />
      </footer>
      {sortOpen && (
        <CastawaySortSheet sort={castawaySort} onChange={setCastawaySort} onClose={() => setSortOpen(false)} />
      )}
      {scoringOpen && scoring && <ScoringSheet categories={scoring} onClose={() => setScoringOpen(false)} />}
      {openTeamId !== undefined && (
        <TeamSheet
          key={openTeamId}   // a fresh sheet for each team, so one's data doesn't show while the next loads
          teamId={openTeamId}
          teamData={toTeam(homeData, openTeamId)}
          onClose={() => navigate(pathname, { replace: true })}
        />
      )}
    </main>
  );
}
