import { useState, type ReactNode } from 'react';
import type { CastawayName } from 'shared/castaway';
import {
  BarChart,
  BottomSheet,
  Button,
  ButtonLink,
  Card,
  CardHeader,
  CardHeaderLink,
  CardRow,
  CardRowGroup,
  ClickableCardRow,
  ExpandableCard,
  ExpandableCardHeader,
  ExpandableCardRow,
  Switcher,
  TileButton,
  type TileColors,
  TitleHeader,
  type ButtonProps,
} from '../components/ui';
import { CastawayPicker } from '../components/castaway-picker/CastawayPicker';
import { CastawaysTable, type CastawayStanding } from '../components/castaways-table/CastawaysTable';
import { SeasonChart } from '../components/season-chart/SeasonChart';
import { StandingsTable, type StandingsTableRow } from '../components/standings-table/StandingsTable';
import { TeamName } from '../components/team-name/TeamName';
import { TribeBadge } from '../components/tribe-badge/TribeBadge';
import '../styles/tokens.css';

// Dev-only page for checking each component against the design system's previews. Not part of the build:
// vite.config.ts only builds index.html, and the dev server serves this page at /survivor/next/gallery.html.

const TILE_COLORS: TileColors = {
  background: 'var(--color-surface)',
  border: 'var(--color-border)',
  text: 'var(--color-text)',
};

// One component's block: its name, then its states side by side
export function GallerySection({ name, children }: { name: string; children: ReactNode }) {
  return (
    <section>
      <h2>{name}</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>{children}</div>
    </section>
  );
}

// One Button color variant in each of its forms, on the background it is meant for
function ButtonExamples({ variant }: { variant: ButtonProps['variant'] }) {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 'var(--space-md)',
        padding: 'var(--space-md)',
        borderRadius: 'var(--radius-card)',
        background: variant === 'secondary-ground' || variant === 'primary-ground' ? 'var(--color-bg-primary)' : 'var(--color-surface)',
      }}
    >
      <Button variant={variant} label="Text only" />
      <Button variant={variant} icon="close" aria-label="Icon only" />
      <Button variant={variant} icon="chevron-down" label="Icon with text" />
      <Button variant={variant} disabled label="Disabled" />
      <ButtonLink variant={variant} href="/" label="Link" />
    </div>
  );
}

// A sheet is open for as long as it's rendered, so this only renders it after the button is pressed
function BottomSheetExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button label="Open sheet" onClick={() => setOpen(true)} />
      {open && (
        <BottomSheet aria-label="Example sheet" closeLabel="Close example sheet" onClose={() => setOpen(false)}>
          Sheet content
        </BottomSheet>
      )}
    </>
  );
}

// Two Switchers on the teal ground they are meant for
function SwitcherExamples() {
  const [metric, setMetric] = useState<'points' | 'rank'>('points');
  const [filter, setFilter] = useState<'everyone' | 'still-in'>('everyone');
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 'var(--space-md)',
        padding: 'var(--space-md)',
        borderRadius: 'var(--radius-card)',
        background: 'var(--color-bg-primary)',
      }}
    >
      <Switcher
        aria-label="Chart metric"
        options={[{ value: 'points', label: 'Points' }, { value: 'rank', label: 'Rank' }]}
        value={metric}
        onChange={setMetric}
      />
      <Switcher
        aria-label="Filter castaways"
        options={[{ value: 'everyone', label: 'Everyone' }, { value: 'still-in', label: 'Still in' }]}
        value={filter}
        onChange={setFilter}
      />
    </div>
  );
}

const chartTeams = [
  {
    id: 1,
    name: 'Amie',
    color: 'var(--color-player-1)',
    points: [5, 10, 19, 31, 40, 52, 61, 66, 74, 79, 88, 93, 104],
    ranks: [3, 3, 2, 1, 1, 1, 1],
  },
  {
    id: 3,
    name: 'Bea',
    color: 'var(--color-player-2)',
    points: [8, 12, 18, 26, 36, 43, 48, 57, 63, 75, 84, 96, 101],
    ranks: [2, 2, 3, 3, 2, 3, 2],
  },
  {
    id: 4,
    name: 'Carlos',
    color: 'var(--color-player-3)',
    points: [9, 15, 22, 29, 35, 44, 45, 49, 58, 62, 70, 73, 80],
    ranks: [1, 1, 1, 2, 3, 2, 3],
  },
  {
    id: 2,
    name: 'Andrew',
    color: 'var(--color-player-4)',
    points: [2, 6, 9, 13, 20, 26, 32, 36, 45, 51, 55, 64, 69],
    ranks: [5, 5, 5, 5, 5, 5, 4],
  },
  {
    id: 5,
    name: 'Dana',
    color: 'var(--color-player-5)',
    points: [3, 8, 12, 17, 21, 27, 28, 31, 33, 38, 40, 41, 43],
    ranks: [4, 4, 4, 4, 4, 4, 5],
  },
];

// One BarChart on the parchment it is meant for, at phone width
function BarChartExample({ values }: { values: number[] }) {
  return (
    <div style={{ width: '100%', maxWidth: 390 }}>
      <Card>
        <div style={{ padding: 'var(--space-md)' }}>
          <BarChart
            aria-label="Points each episode"
            color="var(--color-player-1)"
            bars={values.map((value, i) => ({ label: `Ep ${i + 1}`, value }))}
          />
        </div>
      </Card>
    </div>
  );
}

// One SeasonChart metric on the teal ground it is meant for, at phone width. Ranks only go up to episode 7.
function SeasonChartExample({ metric, episodeCount }: { metric: 'points' | 'rank'; episodeCount: number }) {
  return (
    <div
      style={{
        boxSizing: 'border-box',
        width: '100%',
        maxWidth: 390,
        padding: 'var(--space-md)',
        borderRadius: 'var(--radius-card)',
        background: 'var(--color-bg-primary)',
      }}
    >
      <SeasonChart
        metric={metric}
        series={chartTeams.map(({ id, name, color, points, ranks }) => ({
          id,
          name,
          color,
          values: (metric === 'rank' ? ranks : points).slice(0, episodeCount),
        }))}
        episodeLabels={Array.from({ length: episodeCount }, (_, i) => `Ep ${i + 1}`)}
      />
    </div>
  );
}

const teams: StandingsTableRow[] = [
  {
    id: 1,
    rank: 1,
    ranksGained: 0,
    teamName: { name: 'Amie', color: 'var(--color-player-1)' },
    activeCount: 3,
    memberCount: 5,
    points: 61,
    href: '#Amie',
  },
  {
    id: 3,
    rank: 2,
    ranksGained: 1,
    teamName: { name: 'Bea', color: 'var(--color-player-2)' },
    activeCount: 4,
    memberCount: 5,
    points: 48,
    href: '#Bea',
  },
  {
    id: 4,
    rank: 3,
    ranksGained: -1,
    teamName: { name: 'Carlos', color: 'var(--color-player-3)' },
    activeCount: 2,
    memberCount: 5,
    points: 44,
    href: '#Carlos',
  },
  {
    id: 2,
    rank: 4,
    ranksGained: 1,
    teamName: { name: 'Andrew', color: 'var(--color-player-4)' },
    activeCount: 2,
    memberCount: 5,
    points: 32,
    href: '#Andrew',
  },
  {
    id: 5,
    rank: 5,
    ranksGained: -1,
    teamName: { name: 'Dana', color: 'var(--color-player-5)' },
    activeCount: 1,
    memberCount: 5,
    points: 27,
    href: '#Dana',
  },
];

// Tribe colors are per-season data rather than tokens, so the examples carry their own
const lagi = { name: 'Lagi', color: '#1f7a5a' };
const vatu = { name: 'Vatu', color: '#1f7a5a' };

const castaways: CastawayStanding[] = [
  {
    id: 101,
    name: 'Kai Moreno',
    note: '◆ Idol',
    tribe: lagi,
    eliminated: false,
    teamName: { name: 'Amie', color: 'var(--color-player-1)' },
    points: 26,
    href: '#Kai',
  },
  {
    id: 102,
    name: 'Priya Das',
    tribe: lagi,
    eliminated: false,
    teamName: { name: 'Bea', color: 'var(--color-player-2)' },
    points: 24,
    href: '#Priya',
  },
  {
    id: 103,
    name: 'Sam Reyes',
    note: '◆ Extra vote',
    tribe: lagi,
    eliminated: false,
    teamName: { name: 'Carlos', color: 'var(--color-player-3)' },
    points: 19,
    href: '#Sam',
  },
  {
    id: 105,
    name: 'Theo Park',
    note: '6th out',
    tribe: lagi,
    eliminated: true,
    teamName: { name: 'Amie', color: 'var(--color-player-1)' },
    points: 14,
    href: '#Theo',
  },
  {
    id: 107,
    name: 'Mara Bell',
    note: '4th out',
    tribe: vatu,
    eliminated: true,
    teamName: { name: 'Amie', color: 'var(--color-player-1)' },
    points: -9,
    href: '#Mara',
  },
];

const castawayNames: CastawayName[] = [
  { id: 101, firstName: 'Sam', lastName: 'Reyes', nickname: null },
  { id: 102, firstName: 'Rosa', lastName: 'Lind', nickname: null },
  { id: 103, firstName: 'Theodore', lastName: 'Park', nickname: 'Theo' },
  // Same first name, so both get a last initial
  { id: 104, firstName: 'Kai', lastName: 'Moreno', nickname: null },
  { id: 105, firstName: 'Kai', lastName: 'Bell', nickname: null },
];

function CastawayPickerExample({ initialId }: { initialId: number | null }) {
  const [selectedId, setSelectedId] = useState(initialId);
  return (
    <div style={{ width: '100%', maxWidth: 390 }}>
      <Card>
        <div style={{ padding: 'var(--space-md)' }}>
          <CastawayPicker castaways={castawayNames} selectedId={selectedId} onChange={setSelectedId} />
        </div>
      </Card>
    </div>
  );
}

export function Gallery() {
  return (
    <main>
      <h1>Components</h1>
      {/* Each component task adds its GallerySection here */}
      <GallerySection name="Button">
        <ButtonExamples variant="primary" />
        <ButtonExamples variant="secondary" />
        <ButtonExamples variant="primary-ground" />
        <ButtonExamples variant="secondary-ground" />
      </GallerySection>
      <GallerySection name="Card">
        <div style={{ width: '100%', maxWidth: 390 }}>
          <Card>
            <CardHeader>Immunity &amp; reward challenge</CardHeader>
            <CardRow title="Won individual immunity" rightText="+4" />
            <CardRow title="Holding Idol" subtitle="Since episode 3" />
            <ClickableCardRow title="Andrew" rightText="+7" href="/" />
            <ClickableCardRow
              title="7. Heavy Is the Head That Wears the Crown"
              subtitle="Theo Park voted out · Amie scored most"
              href="/"
            />
            <ExpandableCardRow
              title="Won individual reward"
              rightText="+3"
              details="Won an individual reward challenge."
            />
            <CardRowGroup eyebrow="Episode 7">
              <CardRow title="Won individual immunity" rightText="+4" />
              <CardRow title="Voted out Theo Park" rightText="+1" />
            </CardRowGroup>
          </Card>
        </div>
        <div style={{ width: '100%', maxWidth: 390 }}>
          <Card>
            <ExpandableCardHeader
              detailsLabel="6 tribemates"
              details={
                <>
                  <CardHeaderLink href="/">Priya Das</CardHeaderLink>
                  <CardHeaderLink href="/">Sam Reyes</CardHeaderLink>
                  <CardHeaderLink href="/">Rosa Lind</CardHeaderLink>
                  <CardHeaderLink href="/">Ollie Grant</CardHeaderLink>
                  <CardHeaderLink href="/">Jun Ito</CardHeaderLink>
                  <CardHeaderLink href="/" muted>Theo Park</CardHeaderLink>
                </>
              }
            >
              <TribeBadge {...lagi} />
              Ep 6–7
            </ExpandableCardHeader>
            <CardRow title="Won individual immunity" rightText="+4" />
          </Card>
        </div>
      </GallerySection>
      <GallerySection name="ExpandableCard">
        <div style={{ width: '100%', maxWidth: 390 }}>
          <ExpandableCard more={<div style={{ padding: 'var(--space-md)' }}>Only shown when expanded</div>}>
            <div style={{ padding: 'var(--space-md)' }}>Always shown</div>
          </ExpandableCard>
        </div>
      </GallerySection>
      <GallerySection name="BottomSheet">
        <BottomSheetExample />
      </GallerySection>
      <GallerySection name="TileButton">
        <TileButton label="Label only" colors={TILE_COLORS} />
        <TileButton label="With a detail" detail="Savu" colors={TILE_COLORS} />
      </GallerySection>
      <GallerySection name="TitleHeader">
        <div style={{ width: '100%', maxWidth: 390, padding: 'var(--space-md)', background: 'var(--color-surface)' }}>
          <TitleHeader title="Amie" caption="1st place" rightText={79} rightCaption="points" />
        </div>
        <div
          style={{
            width: '100%',
            maxWidth: 390,
            padding: 'var(--space-md)',
            background: 'var(--color-bg-primary)',
            color: 'var(--color-text-on-bg)',
          }}
        >
          <TitleHeader title="Theo Park" caption="7th out" rightText={14} rightCaption="points" onGround />
        </div>
      </GallerySection>
      <GallerySection name="Switcher">
        <SwitcherExamples />
      </GallerySection>
      <GallerySection name="SeasonChart">
        <SeasonChartExample metric="points" episodeCount={7} />
        <SeasonChartExample metric="rank" episodeCount={7} />
        {/* Too many episodes to fit, so the plot scrolls */}
        <SeasonChartExample metric="points" episodeCount={13} />
      </GallerySection>
      <GallerySection name="BarChart">
        <BarChartExample values={[4, 6, -3, 10, 0, 12, 9]} />
        {/* Too many episodes to fit, so the bars scroll */}
        <BarChartExample values={[5, 5, 9, 12, 9, 12, 9, 5, 8, 5, 7, 11, 6]} />
      </GallerySection>
      <GallerySection name="TeamName">
        <div style={{ display: 'flex', gap: 'var(--space-md)', font: 'var(--type-body)' }}>
          <TeamName name="Andrew" color="var(--color-player-4)" />
          <TeamName name="Amie" color="var(--color-player-1)" />
        </div>
      </GallerySection>
      <GallerySection name="TribeBadge">
        <TribeBadge name="Lagi" color="#1f7a5a" />
        <TribeBadge name="Kalo" color="#c9931a" />
        <TribeBadge name="Vatu" color="#1f7a5a" eliminated />
      </GallerySection>
      <GallerySection name="StandingsTable">
        <div style={{ width: '100%', maxWidth: 390 }}>
          <StandingsTable rows={teams} />
        </div>
      </GallerySection>
      <GallerySection name="CastawayPicker">
        <CastawayPickerExample initialId={null} />
        <CastawayPickerExample initialId={101} />
      </GallerySection>
      <GallerySection name="CastawaysTable">
        <div style={{ width: '100%', maxWidth: 390 }}>
          <CastawaysTable castaways={castaways} collapsedCount={3} />
        </div>
      </GallerySection>
    </main>
  );
}
