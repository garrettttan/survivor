import { ExpandableCard, NumberCell, Table, TextCell, type Column } from '../ui';
import { TeamName, type TeamNameProps } from '../team-name/TeamName';
import { TribeBadge } from '../tribe-badge/TribeBadge';

export interface CastawayStanding {
  name: string;
  /** Muted line under the name, such as an advantage held or "6th out". */
  note?: string;
  /** `color` is "#rrggbb", from the season's tribe data. Not used once the castaway is eliminated. */
  tribe: { name: string; color: string };
  eliminated: boolean;
  teamName: TeamNameProps;
  points: number;
  href: string;
}

export interface CastawaysTableProps {
  castaways: CastawayStanding[];
  /** How many rows show before "Show all" is tapped. */
  collapsedCount: number;
}

const columns: Column<CastawayStanding>[] = [
  { header: 'Castaway', render: castaway => <TextCell text={castaway.name} subtext={castaway.note} /> },
  {
    header: 'Tribe',
    render: castaway => <TribeBadge {...castaway.tribe} eliminated={castaway.eliminated} />,
    width: '3.5rem',
  },
  {
    header: 'Team',
    render: castaway => <TeamName {...castaway.teamName} />,
    width: '3.5rem',
  },
  { header: 'Points', render: castaway => <NumberCell value={castaway.points} />, align: 'end', width: '3.5rem' },
];

export function CastawaysTable({ castaways, collapsedCount }: CastawaysTableProps) {
  return (
    <ExpandableCard canExpand={castaways.length > collapsedCount}>
      {showAll => (
        <Table
          columns={columns}
          rows={showAll ? castaways : castaways.slice(0, collapsedCount)}
          getRowKey={castaway => castaway.name}
          getRowLink={castaway => ({ href: castaway.href, label: castaway.name })}
        />
      )}
    </ExpandableCard>
  );
}
