import { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Card, CardFooter, NumberCell, Table, TextCell, type Column } from '../ui';
import { TeamName } from '../team-name/TeamName';
import { TribeBadge } from '../tribe-badge/TribeBadge';
import './CastawaysTable.css';

export interface CastawayStanding {
  name: string;
  /** Muted line under the name, such as an advantage held or "6th out". */
  note?: string;
  tribeName: string;
  /** "#rrggbb", from the season's tribe data. Not used once the castaway is eliminated. */
  tribeColor: string;
  eliminated: boolean;
  teamName: string;
  /** Any CSS color, normally one of the --color-player tokens. */
  teamColor: string;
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
    render: ({ tribeName, tribeColor, eliminated }) => (
      <TribeBadge name={tribeName} color={tribeColor} eliminated={eliminated} />
    ),
    width: '3.5rem',
  },
  {
    header: 'Team',
    render: castaway => <TeamName name={castaway.teamName} color={castaway.teamColor} />,
    width: '3.5rem',
  },
  { header: 'Points', render: castaway => <NumberCell value={castaway.points} />, align: 'end', width: '3.5rem' },
];

export function CastawaysTable({ castaways, collapsedCount }: CastawaysTableProps) {
  const [expanded, setExpanded] = useState(false);
  // Keeps the extra rows on the page until the closing animation has covered them
  const [closing, setClosing] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const startHeight = useRef<number | null>(null);

  function toggle() {
    // Measured before the rows change. Mid-animation this is the current height, so a second tap reverses smoothly.
    startHeight.current = listRef.current!.getBoundingClientRect().height;
    setClosing(expanded);
    setExpanded(!expanded);
  }

  // A layout effect starts the animation before the browser paints the list at its new height
  useLayoutEffect(() => {
    const list = listRef.current!;
    const from = startHeight.current;
    if (from === null) return;   // first render, nothing was tapped
    startHeight.current = null;

    const to = expanded ? list.scrollHeight : getCollapsedHeight(list, collapsedCount);
    const { transitionDuration, transitionTimingFunction } = getComputedStyle(list);
    const animation = list.animate([{ height: `${from}px` }, { height: `${to}px` }], {
      duration: parseFloat(transitionDuration) * 1000,   // computed durations are always in seconds
      easing: transitionTimingFunction,
    });
    // flushSync removes the rows before the next paint; otherwise the full list could flash back
    animation.onfinish = () => flushSync(() => setClosing(false));
    return () => animation.cancel();
  }, [expanded, collapsedCount]);

  return (
    <Card>
      <div ref={listRef} className="castaways-list">
        <Table
          columns={columns}
          rows={expanded || closing ? castaways : castaways.slice(0, collapsedCount)}
          getRowKey={castaway => castaway.name}
          getRowLink={castaway => ({ href: castaway.href, label: castaway.name })}
        />
      </div>
      {castaways.length > collapsedCount && (
        <CardFooter expanded={expanded} onClick={toggle}>{expanded ? 'Show less' : 'Show all'}</CardFooter>
      )}
    </Card>
  );
}

// The distance from the top of the list to its first extra row
function getCollapsedHeight(list: HTMLElement, collapsedCount: number): number {
  const firstExtraRow = list.querySelectorAll('tbody tr')[collapsedCount];
  return firstExtraRow.getBoundingClientRect().top - list.getBoundingClientRect().top;
}
