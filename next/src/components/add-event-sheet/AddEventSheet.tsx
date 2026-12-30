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
  return (
    <BottomSheet aria-label="Add event" title="Add event" closeLabel="Close add event sheet" onClose={onClose}>
      <div className="add-event-sheet">
        <div className="add-event-field">
          <label htmlFor="add-event-position" className="add-event-label">Position</label>
          <div className="add-event-position">
            <select id="add-event-position" defaultValue="last">
              {eventLabels.length > 0 && <option value="first">First</option>}
              {/* Skips the final event, because after it is the same as "Last" */}
              {eventLabels.slice(0, -1).map((label, i) => <option key={i} value={i}>After {label}</option>)}
              <option value="last">Last</option>
            </select>
            <Icon name="chevron-down" className="add-event-position-icon" />
          </div>
        </div>
        <section className="add-event-field">
          <h3 className="add-event-label">Event type</h3>
          <div className="add-event-types">
            <Card>
              {/* The other types come once their forms are built */}
              <ClickableCardRow title="Tribe change" href={getNewEventHref(episodeId, 'tribeChange')} />
              <ClickableCardRow title="Moment" href={getNewEventHref(episodeId, 'moment')} />
            </Card>
          </div>
        </section>
      </div>
    </BottomSheet>
  );
}
