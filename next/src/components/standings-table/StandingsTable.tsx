import { Card, Icon, Table, TextCell, NumberCell, type Column } from '../ui';
import { TeamName, type TeamNameProps } from '../team-name/TeamName';
import './StandingsTable.css';

export interface TeamStanding {
  rank: number;
  /** Ranks moved since the last episode: positive is up, negative is down, 0 shows nothing. */
  ranksGained: number;
  teamName: TeamNameProps;
  activeCount: number;
  memberCount: number;
  points: number;
  onClick: () => void;
}

export interface StandingsTableProps {
  teams: TeamStanding[];
}

const columns: Column<TeamStanding>[] = [
  { header: 'Rank', render: standing => <RankCell {...standing} />, width: '3rem' },
  {
    header: 'Team',
    render: standing => <TextCell text={<TeamName {...standing.teamName} />} />,
  },
  {
    header: 'Left',
    render: standing => <span className="standings-left">{standing.activeCount}/{standing.memberCount}</span>,
    align: 'end',
    width: '3.5rem',
  },
  { header: 'Points', render: standing => <NumberCell value={standing.points} />, align: 'end', width: '3.5rem' },
];

export function StandingsTable({ teams }: StandingsTableProps) {
  return (
    <Card>
      <Table
        columns={columns}
        rows={teams}
        getRowKey={standing => standing.teamName.name}
        getRowLink={standing => ({ onClick: standing.onClick, label: standing.teamName.name })}
      />
    </Card>
  );
}

function RankCell({ rank, ranksGained }: TeamStanding) {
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
