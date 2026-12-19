import type { ComponentProps, ReactNode } from 'react';
import { Icon } from '../icon/Icon';
import './Card.css';

export interface CardProps {
  children: ReactNode;
}

// Draws a divider between its direct children, such as a Table and a CardFooter.
export function Card({ children }: CardProps) {
  return <div className="card">{children}</div>;
}

export type CardHeaderProps = ComponentProps<'div'>;

export function CardHeader({ className = '', ...rest }: CardHeaderProps) {
  return <div className={`card-header ${className}`} {...rest} />;
}

export interface CardRowGroupProps {
  eyebrow?: ReactNode;
  children: ReactNode;
}

// Rows that belong together, with no dividers between them
export function CardRowGroup({ eyebrow, children }: CardRowGroupProps) {
  return (
    <div className="card-row-group">
      {eyebrow && <div className="card-subtitle">{eyebrow}</div>}
      {children}
    </div>
  );
}

// `href` makes the whole row a link; `details` makes it expand. A row can't do both.
export type CardRowProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  value?: ReactNode;
} & ({ href?: string; details?: never } | { href?: never; details: ReactNode });

export function CardRow({ title, subtitle, value, href, details }: CardRowProps) {
  const content = (
    <>
      <span className="card-row-text">
        <span className="card-row-title">
          {title}
          {details && <Icon name="chevron-down" className="card-icon card-row-toggle" />}
        </span>
        {subtitle && <span className="card-subtitle">{subtitle}</span>}
      </span>
      {value != null && <span className="card-row-value">{value}</span>}
      {href && <Icon name="chevron-right" className="card-icon" />}
    </>
  );

  if (href) return <a href={href} className="card-row card-row-interactive">{content}</a>;
  if (details) {
    return (
      <details className="card-row-expandable">
        <summary className="card-row card-row-interactive">{content}</summary>
        <div className="card-row-details">{details}</div>
      </details>
    );
  }
  return <div className="card-row">{content}</div>;
}

export interface CardFooterProps {
  /** Whether the list above is showing in full. Points the chevron up and tells screen readers. */
  expanded: boolean;
  onClick: () => void;
  children: ReactNode;
}

export function CardFooter({ expanded, onClick, children }: CardFooterProps) {
  return (
    <button type="button" aria-expanded={expanded} className="card-footer" onClick={onClick}>
      {children}
      <Icon name="chevron-down" className="card-footer-icon" />
    </button>
  );
}
