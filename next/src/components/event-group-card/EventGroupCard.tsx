import { Fragment } from 'react';
import type { GameEventDisplay, OutcomeDisplay, TextPart } from 'shared/episode';
import { formatPoints } from '../../format-points';
import { CastawayLink } from '../castaway-link/CastawayLink';
import { TribeBadge } from '../tribe-badge/TribeBadge';
import { Card, CardHeader, CardRow, CardRowGroup, EditableCardHeader } from '../ui';
import './EventGroupCard.css';

export interface EventGroupCardProps {
  group: GameEventDisplay;
  /** Makes the header an edit button. */
  onEdit?: () => void;
}

export function EventGroupCard({ group: { label, outcomes }, onEdit }: EventGroupCardProps) {
  // Only starting tribes and swaps have outcomes that are just a tribe. Checked for the whole card so that its
  // "No tribe" outcome, which is plain text, gets the same layout.
  const listsTribes = outcomes.some(({ text }) => text.length === 1 && isTribe(text[0]));
  const Outcome = listsTribes ? TribeOutcome : OutcomeRow;

  return (
    <Card>
      {onEdit ? <EditableCardHeader label={label} onEdit={onEdit} /> : <CardHeader>{label}</CardHeader>}
      {outcomes.map((outcome, i) => <Outcome key={i} {...outcome} />)}
    </Card>
  );
}

function isTribe(part: TextPart): boolean {
  return typeof part !== 'string' && part.type === 'tribe';
}

// A tribe with its castaways listed underneath
function TribeOutcome({ text, castaways = [] }: OutcomeDisplay) {
  return (
    <CardRowGroup>
      <div className="episode-tribe">
        {text.map((part, i) => <OutcomeText key={i} part={part} />)}
      </div>
      <div className="episode-tribe-castaways">
        {castaways.map(castaway => <CastawayLink key={castaway.id} {...castaway} />)}
      </div>
    </CardRowGroup>
  );
}

function OutcomeRow({ text, castaways = [], points }: OutcomeDisplay) {
  return (
    <div className="episode-event">
      <CardRow
        title={
          <>
            {text.map((part, i) => <OutcomeText key={i} part={part} />)}
            {castaways.map((castaway, i) => (
              <Fragment key={castaway.id}>{i === 0 ? ' · ' : ', '}<CastawayLink {...castaway} /></Fragment>
            ))}
          </>
        }
        rightText={points !== undefined && (
          <>
            {formatPoints(points)}
            {castaways.length > 1 && <span className="episode-points-each"> ea</span>}
          </>
        )}
      />
    </div>
  );
}

function OutcomeText({ part }: { part: TextPart }) {
  if (typeof part === 'string') return part;
  switch (part.type) {
    case 'castaway':
      return <CastawayLink {...part.castaway} />;
    case 'tribe':
      return <TribeBadge {...part.tribe} />;
    case 'advantage':
      return `◆ ${part.name}`;
  }
}
