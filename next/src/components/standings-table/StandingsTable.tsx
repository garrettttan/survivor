import { Card, Icon, Table, TextCell, NumberCell, type Column } from '../ui';
import { TeamName, type TeamNameProps } from '../team-name/TeamName';
import './StandingsTable.css';

export interface StandingsTableRow {
  id: number;
  rank: number;
  /** Ranks moved since the last episode: positive is up, negative is down, 0 shows nothing. */
  ranksGained: number;
  teamName: TeamNameProps;
  activeCount: number;
  memberCount: number;
  points: number;
  href: string;
}

export interface StandingsTableProps {
  rows: StandingsTableRow[];
}

const columns: Column<StandingsTableRow>[] = [
  { header: 'Rank', render: row => <RankCell {...row} />, width: '3rem' },
  {
    header: 'Team',
    render: row => <TextCell text={<TeamName {...row.teamName} />} />,
  },
  {
    header: 'Left',
    render: row => <span className="standings-left">{row.activeCount}/{row.memberCount}</span>,
    align: 'end',
    width: '3.5rem',
  },
  { header: 'Points', render: row => <NumberCell value={row.points} />, align: 'end', width: '3.5rem' },
];

export function StandingsTable({ rows }: StandingsTableProps) {
  return (
    <Card>
      <Table
        columns={columns}
        rows={rows}
        getRowKey={row => row.id}
        getRowLink={row => ({ href: row.href, label: row.teamName.name })}
      />
    </Card>
  );
}

function RankCell({ rank, ranksGained }: StandingsTableRow) {
  const direction = ranksGained > 0 ? 'up' : 'down';
  const ranksMoved = Math.abs(ranksGained);
  return (
    <div className="standings-rank">
      <NumberCell value={rank} />
      {ranksMoved > 0 && (
        <span role="img" aria-label={`${direction} ${ranksMoved}`} className="standings-change">
          <Icon name={`arrow-${direction}`} className="standings-arrow" />
          {ranksMoved}
        </span>
      )}
    </div>
  );
}
