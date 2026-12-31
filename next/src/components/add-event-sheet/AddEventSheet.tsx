import { useState } from 'react';
import { getNewEventHref } from '../../routes';
import { BottomSheet, Card, ClickableCardRow, Icon } from '../ui';
import './AddEventSheet.css';

export interface AddEventSheetProps {
  episodeId: number;
  /** The episode's events so far, in order. The new one can go before or after any of them. */
  eventLabels: string[];
  onClose: () => void;
}

export function AddEventSheet({ episodeId, eventLabels, onClose }: AddEventSheetProps) {
  // Where the event goes among the episode's events: 0 is first
  const [position, setPosition] = useState(eventLabels.length);

  return (
    <BottomSheet aria-label="Add event" title="Add event" closeLabel="Close add event sheet" onClose={onClose}>
      <div className="add-event-sheet">
        <div className="add-event-field">
          <label htmlFor="add-event-position" className="add-event-label">Position</label>
          <div className="add-event-position">
            <select
              id="add-event-position"
              value={position}
              onChange={event => setPosition(Number(event.target.value))}
            >
              {eventLabels.length > 0 && <option value={0}>First</option>}
              {/* Skips the final event, because after it is the same as "Last" */}
              {eventLabels.slice(0, -1).map((label, i) => <option key={i} value={i + 1}>After {label}</option>)}
              <option value={eventLabels.length}>Last</option>
            </select>
            <Icon name="chevron-down" className="add-event-position-icon" />
          </div>
        </div>
        <section className="add-event-field">
          <h3 className="add-event-label">Event type</h3>
          <div className="add-event-types">
            <Card>
              {/* The other types come once their forms are built */}
              <ClickableCardRow title="Tribe change" href={getNewEventHref(episodeId, 'tribeChange', position)} />
              <ClickableCardRow title="Challenge" href={getNewEventHref(episodeId, 'challenge', position)} />
              <ClickableCardRow title="Advantage" href={getNewEventHref(episodeId, 'advantage', position)} />
              <ClickableCardRow title="Moment" href={getNewEventHref(episodeId, 'moment', position)} />
            </Card>
          </div>
        </section>
      </div>
    </BottomSheet>
  );
}
