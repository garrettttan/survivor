import { BottomSheet, Button } from '../ui';
import './NewEpisodeSheet.css';

export interface NewEpisodeSheetProps {
  /** The number the episode field starts with. */
  nextNumber: number;
  onClose: () => void;
}

export function NewEpisodeSheet({ nextNumber, onClose }: NewEpisodeSheetProps) {
  return (
    <BottomSheet aria-label="New episode" title="New episode" closeLabel="Close new episode sheet" onClose={onClose}>
      <form className="new-episode-form">
        <div className="new-episode-number-and-date">
          <label className="new-episode-field">
            Episode
            <input type="number" name="number" min={1} defaultValue={nextNumber} className="new-episode-input" />
          </label>
          <label className="new-episode-field">
            Air date
            <input type="date" name="airDate" defaultValue={getToday()} className="new-episode-input" />
          </label>
        </div>
        <label className="new-episode-field">
          Title
          <input type="text" name="title" placeholder="Episode title" className="new-episode-input" />
        </label>
        {/* Does nothing until there is an endpoint to create episodes */}
        <Button label="Create episode" />
      </form>
    </BottomSheet>
  );
}

// Today in the local timezone, as the YYYY-MM-DD that date inputs need. Not toISOString, because that is in UTC, where
// it is already tomorrow on a US evening.
function getToday(): string {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, '0');   // getMonth counts from 0
  const day = String(today.getDate()).padStart(2, '0');
  return `${today.getFullYear()}-${month}-${day}`;
}
