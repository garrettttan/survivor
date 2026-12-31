import type { ComponentProps, ReactNode } from 'react';
import './TileButton.css';

/** Each is any CSS color, such as a token's `var(--…)`. */
export interface TileColors {
  background: string;
  border: string;
  text: string;
}

export interface TileButtonProps extends Omit<ComponentProps<'button'>, 'children' | 'style'> {
  label: ReactNode;
  colors: TileColors;
  /** Sits on the right, such as a check or a tribe's name. */
  detail?: ReactNode;
}

// One option in a grid of them
export function TileButton({ label, colors, detail, className = '', type = 'button', ...rest }: TileButtonProps) {
  return (
    <button
      type={type}
      className={`tile-button ${className}`}
      style={{ backgroundColor: colors.background, borderColor: colors.border, color: colors.text }}
      {...rest}
    >
      <span className="tile-button-label">{label}</span>
      {detail && <span className="tile-button-detail">{detail}</span>}
    </button>
  );
}
