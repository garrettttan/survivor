import { BottomSheet, Card, CardRow, Icon } from '../ui';
import './AddEventSheet.css';

const EVENT_TYPES = ['Tribe change', 'Challenge', 'Tribal Council', 'Advantage', 'Camp moment'];

export interface AddEventSheetProps {
  /** The episode's events so far, in order. The new one can go before or after any of them. */
  eventLabels: string[];
  onClose: () => void;
}

export function AddEventSheet({ eventLabels, onClose }: AddEventSheetProps) {
  return (
    <BottomSheet aria-label="Add event" closeLabel="Close add event" onClose={onClose}>
      <div className="add-event-sheet">
        <h2 className="add-event-title">Add event</h2>
        <div className="add-event-field">
          <label htmlFor="add-event-position" className="add-event-label">Position</label>
          <div className="add-event-position">
            <select id="add-event-position">
              <option value="end">At the end</option>
              {eventLabels.map((label, i) => (
                <option key={i} value={i + 1}>
                  {i + 1} · {i === 0 ? `Before ${label}` : `After ${eventLabels[i - 1]}`}
                </option>
              ))}
            </select>
            <Icon name="chevron-down" className="add-event-position-icon" />
          </div>
        </div>
        <section className="add-event-field">
          <h3 className="add-event-label">Event type</h3>
          <div className="add-event-types">
            <Card>
              {/* Not links until each type's form is built */}
              {EVENT_TYPES.map(eventType => <CardRow key={eventType} title={eventType} />)}
            </Card>
          </div>
        </section>
      </div>
    </BottomSheet>
  );
}
