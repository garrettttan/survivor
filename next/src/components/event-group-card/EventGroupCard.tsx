import type { EpisodeEvent, EpisodeEventGroup } from 'shared/episode';
import { formatPoints } from '../../format-points';
import { CastawayLink } from '../castaway-link/CastawayLink';
import { Card, CardHeader, CardRow } from '../ui';
import './EventGroupCard.css';

export interface EventGroupCardProps {
  group: EpisodeEventGroup;
}

export function EventGroupCard({ group: { label, events } }: EventGroupCardProps) {
  return (
    <Card>
      <CardHeader>{label}</CardHeader>
      {events.map((event, i) => <EventRow key={i} event={event} />)}
    </Card>
  );
}

function EventRow({ event }: { event: EpisodeEvent }) {
  return <div className="episode-event">{event.type === 'votes' ? <VotesRow {...event} /> : <OutcomeRow {...event} />}</div>;
}

function OutcomeRow({ text, castaway, points }: Extract<EpisodeEvent, { type: 'outcome' }>) {
  return <CardRow title={<>{text} · <CastawayLink {...castaway} /></>} rightText={formatPoints(points)} />;
}

function VotesRow({ target, voters, pointsEach }: Extract<EpisodeEvent, { type: 'votes' }>) {
  return (
    <CardRow
      title={<>{voters.length} {voters.length === 1 ? 'vote' : 'votes'} for <CastawayLink {...target} /></>}
      subtitle={
        <span className="episode-voters">
          {voters.map(voter => <CastawayLink key={voter.id} {...voter} />)}
        </span>
      }
      rightText={<>{formatPoints(pointsEach)} <span className="episode-points-each">ea</span></>}
    />
  );
}
