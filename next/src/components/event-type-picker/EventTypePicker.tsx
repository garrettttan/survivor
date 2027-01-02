import { Icon, TileButton, type TileColors } from '../ui';
import './EventTypePicker.css';

const OPTION_COLORS: TileColors = {
  background: 'var(--color-action-strong)',
  border: 'var(--color-border-on-bg)',
  text: 'var(--color-text-on-bg)',
};

const SELECTED_OPTION_COLORS: TileColors = {
  background: 'var(--color-surface)',
  border: 'var(--color-surface)',
  text: 'var(--color-text)',
};

export interface EventTypePickerProps {
  /** Names the group for screen readers, e.g. "Moment type". */
  'aria-label': string;
  types: string[];
  /** One of `types`. */
  selectedType: string;
  /** Any of `types` that can't be picked right now. */
  disabledTypes?: string[];
  /** Left out while an event only has a form for one of its types, so tapping does nothing. */
  onSelect?: (type: string) => void;
}

// The kinds of one event, such as a swap or a merge for a tribe change
export function EventTypePicker({
  'aria-label': ariaLabel, types, selectedType, disabledTypes = [], onSelect,
}: EventTypePickerProps) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className="event-type-picker">
      {types.map(type => {
        const selected = type === selectedType;
        return (
          <TileButton
            key={type}
            label={type}
            colors={selected ? SELECTED_OPTION_COLORS : OPTION_COLORS}
            detail={selected && <Icon name="check" className="event-type-check" />}
            role="radio"
            aria-checked={selected}
            disabled={disabledTypes.includes(type)}
            className="event-type-option"
            onClick={() => onSelect?.(type)}
          />
        );
      })}
    </div>
  );
}
