import type { ComponentProps } from 'react';
import { Icon, type IconName } from '../icon/Icon';
import './Button.css';

// An icon on its own has no readable text, so the type requires a label for screen readers.
type ButtonContent =
  | { label: string; icon?: IconName }
  | { label?: never; icon: IconName; 'aria-label': string };

export type ButtonProps = Omit<ComponentProps<'button'>, 'children'> & {
  /** `primary` and `secondary` sit on parchment surfaces, `ground` on the teal page ground. */
  variant?: 'primary' | 'secondary' | 'ground';
} & ButtonContent;

// `type` defaults to "button" because the HTML default, "submit", would submit any form around it.
export function Button({ variant = 'primary', icon, label, className = '', type = 'button', ...rest }: ButtonProps) {
  const layout = getLayout(label, icon);
  return (
    <button type={type} className={`button button-${variant} ${layout} ${className}`} {...rest}>
      {icon && <Icon name={icon} className="button-icon" />}
      {label}
    </button>
  );
}

function getLayout(label?: string, icon?: IconName): string {
  if (!icon) return '';
  if (!label) return 'button-icon-only';
  return 'button-with-icon';
}
