import { ExpandableCard, NumberCell, Table, TextCell, type Column } from '../ui';
import { TeamName, type TeamNameProps } from '../team-name/TeamName';
import { TribeBadge } from '../tribe-badge/TribeBadge';
import './CastawaysTable.css';

export interface CastawaysTableRow {
  id: number;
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
  castaways: CastawaysTableRow[];
  /** How many rows show before "Show all" is tapped. */
  collapsedCount: number;
}

const columns: Column<CastawaysTableRow>[] = [
  {
    header: 'Castaway',
    render: ({ name, note, eliminated }) => (
      <TextCell
        text={eliminated ? <span className="castaway-eliminated castaway-eliminated-name">{name}</span> : name}
        subtext={note}
      />
    ),
  },
  {
    header: 'Tribe',
    render: castaway => <TribeBadge {...castaway.tribe} eliminated={castaway.eliminated} />,
    align: 'end',
    width: '3.5rem',
  },
  {
    header: 'Team',
    render: ({ teamName, eliminated }) => (
      <span className={eliminated ? 'castaway-eliminated' : undefined}><TeamName {...teamName} /></span>
    ),
    align: 'end',
    width: '3.5rem',
  },
  {
    header: 'Points',
    render: ({ points, eliminated }) => (
      <span className={eliminated ? 'castaway-eliminated' : undefined}><NumberCell value={points} /></span>
    ),
    align: 'end',
    width: '3.5rem',
  },
];

export function CastawaysTable({ castaways, collapsedCount }: CastawaysTableProps) {
  const extra = castaways.slice(collapsedCount);
  const tableProps = {
    columns,
    getRowKey: (castaway: CastawaysTableRow) => castaway.id,
    getRowLink: (castaway: CastawaysTableRow) => ({ href: castaway.href, label: castaway.name }),
  };

  // The extra rows need their own table, because a drawer can't wrap only some of a table's rows
  return (
    <ExpandableCard more={extra.length > 0 && <Table {...tableProps} rows={extra} hideHeader />}>
      <Table {...tableProps} rows={castaways.slice(0, collapsedCount)} />
    </ExpandableCard>
  );
}
