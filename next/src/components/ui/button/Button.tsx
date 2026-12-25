import type { ComponentProps } from 'react';
import { Link } from 'react-router';
import { Icon, type IconName } from '../icon/Icon';
import './Button.css';

// An icon on its own has no readable text, so the type requires a label for screen readers.
type ButtonContent =
  | { label: string; icon?: IconName }
  | { label?: never; icon: IconName; 'aria-label': string };

type ButtonStyle = {
  /** `primary` and `secondary` sit on parchment surfaces, `primary-ground` and `secondary-ground` on the teal page ground. */
  variant?: 'primary' | 'secondary' | 'primary-ground' | 'secondary-ground';
};

export type ButtonProps = Omit<ComponentProps<'button'>, 'children'> & ButtonStyle & ButtonContent;

export type ButtonLinkProps = { href: string } & ButtonStyle & ButtonContent;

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

// Looks like a Button but goes to a URL. Links can't be disabled, so render a disabled Button when there's no URL.
export function ButtonLink({ href, variant = 'primary', icon, label, ...rest }: ButtonLinkProps) {
  return (
    <Link to={href} className={`button button-${variant} ${getLayout(label, icon)}`} {...rest}>
      {icon && <Icon name={icon} className="button-icon" />}
      {label}
    </Link>
  );
}

function getLayout(label?: string, icon?: IconName): string {
  if (!icon) return '';
  if (!label) return 'button-icon-only';
  return 'button-with-icon';
}
