import './Switcher.css';

export interface SwitcherOption<T extends string> {
  value: T;
  label: string;
}

export interface SwitcherProps<T extends string> {
  options: [SwitcherOption<T>, SwitcherOption<T>];
  /** The selected option's value. */
  value: T;
  onChange: (value: T) => void;
  /** Names the pair for screen readers, e.g. "Chart metric". */
  'aria-label': string;
}

// A two-option pill that switches a view or filters a list in place. Sits on the teal page ground.
export function Switcher<T extends string>({ options, value, onChange, 'aria-label': ariaLabel }: SwitcherProps<T>) {
  return (
    <div role="tablist" aria-label={ariaLabel} className="switcher">
      {options.map(option => (
        <button
          key={option.value}
          type="button"
          role="tab"
          aria-selected={option.value === value}
          className="switcher-tab"
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
