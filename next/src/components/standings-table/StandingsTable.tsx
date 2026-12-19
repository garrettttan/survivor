import { Card, Icon, Table, TextCell, NumberCell, type Column } from '../ui';
import { TeamName } from '../team-name/TeamName';
import './StandingsTable.css';

export interface TeamStanding {
  place: number;
  /** Places moved since the last episode: positive is up, negative is down, 0 shows nothing. */
  placesGained: number;
  teamName: string;
  /** Any CSS color, normally one of the --color-player tokens. */
  color: string;
  activeCount: number;
  memberCount: number;
  points: number;
  href: string;
}

export interface StandingsTableProps {
  teams: TeamStanding[];
}

const columns: Column<TeamStanding>[] = [
  { header: 'Rank', render: team => <PlaceCell {...team} />, width: '3rem' },
  {
    header: 'Team',
    render: team => <TextCell text={<TeamName name={team.teamName} color={team.color} />} />,
  },
  {
    header: 'Left',
    render: team => <span className="standings-left">{team.activeCount}/{team.memberCount}</span>,
    align: 'end',
    width: '3.5rem',
  },
  { header: 'Points', render: team => <NumberCell value={team.points} />, align: 'end', width: '3.5rem' },
];

export function StandingsTable({ teams }: StandingsTableProps) {
  return (
    <Card>
      <Table
        columns={columns}
        rows={teams}
        getRowKey={team => team.teamName}
        getRowLink={team => ({ href: team.href, label: team.teamName })}
      />
    </Card>
  );
}

function PlaceCell({ place, placesGained }: TeamStanding) {
  const direction = placesGained > 0 ? 'up' : 'down';
  const places = Math.abs(placesGained);
  return (
    <div className="standings-place">
      <NumberCell value={place} />
      {places > 0 && (
        <span role="img" aria-label={`${direction} ${places}`} className="standings-change">
          <Icon name={`arrow-${direction}`} className="standings-arrow" />
          {places}
        </span>
      )}
    </div>
  );
}
