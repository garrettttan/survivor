import type { ComponentProps, ReactNode } from 'react';
import './TileButton.css';

export interface TileButtonProps extends Omit<ComponentProps<'button'>, 'children'> {
  label: string;
  /** Sits on the right, such as a check or a tribe's name. */
  detail?: ReactNode;
}

// One option in a grid of them. Has no colors of its own: set the background, border and text through className or style.
export function TileButton({ label, detail, className = '', type = 'button', ...rest }: TileButtonProps) {
  return (
    <button type={type} className={`tile-button ${className}`} {...rest}>
      <span className="tile-button-label">{label}</span>
      {detail && <span className="tile-button-detail">{detail}</span>}
    </button>
  );
}
