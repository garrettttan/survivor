import { useEffect, useState } from 'react';
import type { CastawayStanding } from 'shared/home';
import type { TeamResponse } from 'shared/team';
import { fetchTeam } from '../../api/team';
import { ordinal } from '../../ordinal';
import { getCastawayHref } from '../../routes';
import { getTeamColors } from '../../team-colors';
import { BarChart, BottomSheet, ClickableCardRow, TitleHeader } from '../ui';
import { TeamName } from '../team-name/TeamName';
import '../castaways-table/CastawaysTable.css';   // for the castaway-eliminated classes
import './TeamSheet.css';

export interface TeamSheetProps {
  teamId: number;
  /** The team, if the page already has it. Without it, the sheet loads the team itself. */
  teamData?: TeamResponse;
  onClose: () => void;
}

export function TeamSheet({ teamId, teamData, onClose }: TeamSheetProps) {
  // Undefined while loading, null when there is no such team
  const [team, setTeam] = useState<TeamResponse | null | undefined>(teamData);

  useEffect(() => {
    if (!teamData) fetchTeam(teamId).then(setTeam);
    // Only on opening: the page makes a new teamData object each time it renders
  }, [teamId]);

  return (
    <BottomSheet aria-label={team?.name ?? 'Team'} closeLabel="Close team sheet" onClose={onClose}>
      {team ? <TeamDetails team={team} /> : <h1 className="team-sheet-status">{team === null ? 'Team not found' : 'Loading'}</h1>}
    </BottomSheet>
  );
}

function TeamDetails({ team }: { team: TeamResponse }) {
  const { id, name, allTeamIds, rank, points, roster, winnerPick, episodePoints } = team;
  const color = getTeamColors(allTeamIds)[id];
  // Everyone still in comes first, then highest points first
  const sortedRoster = [...roster].sort((a, b) => Number(a.eliminated) - Number(b.eliminated) || b.points - a.points);

  return (
    <div className="team-sheet">
      <TitleHeader
        title={<TeamName name={name} color={color} />}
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
          color={color}
          bars={episodePoints.map((value, i) => ({ label: `Ep ${i + 1}`, value }))}
        />
      </section>
    </div>
  );
}

interface CastawayRowProps {
  castaway: CastawayStanding;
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
