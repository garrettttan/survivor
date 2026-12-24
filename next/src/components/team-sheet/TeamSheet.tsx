import { ordinal } from '../../ordinal';
import { getCastawayHref } from '../../routes';
import { BarChart, BottomSheet, ClickableCardRow, TitleHeader } from '../ui';
import { TeamName, type TeamNameProps } from '../team-name/TeamName';
import '../castaways-table/CastawaysTable.css';   // for the castaway-eliminated classes
import './TeamSheet.css';

export interface TeamSheetCastaway {
  id: number;
  name: string;
  /** Muted line under the name, such as an advantage held or "6th out". */
  note?: string;
  eliminated: boolean;
  points: number;
}

export interface TeamSheetProps {
  teamName: TeamNameProps;
  rank: number;
  points: number;
  /** In any order. */
  roster: TeamSheetCastaway[];
  /** Without one, the section is left out. */
  winnerPick?: TeamSheetCastaway;
  /** Points scored in each episode, oldest first. Not running totals. */
  episodePoints: number[];
  onClose: () => void;
}

export function TeamSheet({ teamName, rank, points, roster, winnerPick, episodePoints, onClose }: TeamSheetProps) {
  // Everyone still in comes first, then highest points first
  const sortedRoster = [...roster].sort((a, b) => Number(a.eliminated) - Number(b.eliminated) || b.points - a.points);

  return (
    <BottomSheet aria-label={teamName.name} closeLabel="Close team sheet" onClose={onClose}>
      <div className="team-sheet">
        <TitleHeader
          title={<TeamName {...teamName} />}
          caption={`${ordinal(rank)} place`}
          rightText={points}
          rightCaption="points"
        />
        <section aria-labelledby="team-roster-heading">
          <h2 id="team-roster-heading" className="team-sheet-heading">Roster</h2>
          {sortedRoster.map(castaway => <CastawayRow key={castaway.id} castaway={castaway} showPoints />)}
        </section>
        {winnerPick && (
          <section aria-labelledby="team-winner-pick-heading">
            <h2 id="team-winner-pick-heading" className="team-sheet-heading">Winner pick</h2>
            <CastawayRow castaway={winnerPick} showPoints={false} />
          </section>
        )}
        <section aria-labelledby="team-episode-points-heading">
          <h2 id="team-episode-points-heading" className="team-sheet-heading">Points each episode</h2>
          <BarChart
            aria-label="Points each episode"
            color={teamName.color}
            bars={episodePoints.map((value, i) => ({ label: `Ep ${i + 1}`, value }))}
          />
        </section>
      </div>
    </BottomSheet>
  );
}

interface CastawayRowProps {
  castaway: TeamSheetCastaway;
  showPoints: boolean;
}

function CastawayRow({ castaway, showPoints }: CastawayRowProps) {
  const { id, name, note, eliminated, points } = castaway;
  return (
    <div className={`team-sheet-row ${eliminated ? 'castaway-eliminated' : ''}`}>
      <ClickableCardRow
        title={eliminated ? <span className="castaway-eliminated-name">{name}</span> : name}
        subtitle={note}
        rightText={showPoints ? String(points) : undefined}
        href={getCastawayHref(id)}
      />
    </div>
  );
}
