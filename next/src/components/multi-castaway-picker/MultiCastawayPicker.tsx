import type { CastawayRef } from 'shared/castaway';
import { CastawayPicker } from '../castaway-picker/CastawayPicker';
import { Icon } from '../ui';
import './MultiCastawayPicker.css';

export interface MultiCastawayPickerProps {
  castaways: CastawayRef[];
  selectedIds: number[];
  onChange: (castawayIds: number[]) => void;
}

// A search box for picking any number of castaways, for use inside a Card. Each pick becomes a chip under the box.
export function MultiCastawayPicker({ castaways, selectedIds, onChange }: MultiCastawayPickerProps) {
  return (
    <div>
      <CastawayPicker
        castaways={castaways.filter(({ id }) => !selectedIds.includes(id))}
        // Always null, so the box empties after each pick, ready for the next
        selectedId={null}
        onChange={castawayId => castawayId !== null && onChange([...selectedIds, castawayId])}
      />
      {selectedIds.length > 0 && (
        <div className="castaway-chips">
          {selectedIds.map(selectedId => {
            const name = castaways.find(({ id }) => id === selectedId)?.shortName;
            return (
              <button
                key={selectedId}
                type="button"
                aria-label={`Remove ${name}`}
                className="castaway-chip"
                onClick={() => onChange(selectedIds.filter(id => id !== selectedId))}
              >
                {name}
                <Icon name="close" className="castaway-chip-icon" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
