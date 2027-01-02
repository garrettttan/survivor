import type { ReactNode } from 'react';
import { Icon, TileButton, type TileColors } from '../ui';
import './OptionList.css';

const OPTION_COLORS: TileColors = {
  background: 'var(--color-surface-sunken)',
  border: 'var(--color-border)',
  text: 'var(--color-text)',
};

const SELECTED_OPTION_COLORS: TileColors = {
  background: 'var(--color-action)',
  border: 'var(--color-action)',
  text: 'var(--color-on-action)',
};

export interface Option<T> {
  value: T;
  label: ReactNode;
}

export interface OptionListProps<T> {
  options: Option<T>[];
  /** Null when nothing is selected. */
  selectedValue: T | null;
  onSelect: (value: T) => void;
}

// A column of options where one can be selected, for use inside an EventFormField
export function OptionList<T extends string | number>({ options, selectedValue, onSelect }: OptionListProps<T>) {
  return (
    <div className="option-list">
      {options.map(({ value, label }) => {
        const selected = value === selectedValue;
        return (
          <TileButton
            key={value}
            label={label}
            colors={selected ? SELECTED_OPTION_COLORS : OPTION_COLORS}
            detail={selected && <Icon name="check" className="option-list-item-check" />}
            aria-pressed={selected}
            className="option-list-item"
            onClick={() => onSelect(value)}
          />
        );
      })}
    </div>
  );
}
