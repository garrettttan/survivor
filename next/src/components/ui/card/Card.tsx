import type { ReactNode } from 'react';
import { Icon } from '../icon/Icon';
import './Card.css';

export interface CardProps {
  children: ReactNode;
}

// Draws a divider between its direct children, such as a Table and a CardFooter.
export function Card({ children }: CardProps) {
  return <div className="card">{children}</div>;
}

export interface CardHeaderProps {
  children: ReactNode;
}

export function CardHeader({ children }: CardHeaderProps) {
  return <div className="card-header">{children}</div>;
}

export interface CardRowGroupProps {
  eyebrow?: string;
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

export interface CardRowProps {
  title: ReactNode;
  subtitle?: string;
  rightText?: string;
}

export function CardRow(props: CardRowProps) {
  return <div className="card-row"><CardRowContent {...props} /></div>;
}

export interface ClickableCardRowProps extends CardRowProps {
  onClick: () => void;
}

// The whole row is a button
export function ClickableCardRow({ onClick, ...content }: ClickableCardRowProps) {
  return (
    <button type="button" className="card-row card-row-interactive" onClick={onClick}>
      <CardRowContent {...content} />
      <Icon name="chevron-right" className="card-icon" />
    </button>
  );
}

export interface ExpandableCardRowProps extends CardRowProps {
  /** Shown under the row while it is open. */
  details: ReactNode;
}

export function ExpandableCardRow({ title, details, ...content }: ExpandableCardRowProps) {
  const titleWithChevron = <>{title}<Icon name="chevron-down" className="card-icon card-row-toggle" /></>;
  return (
    <details className="card-row-expandable">
      <summary className="card-row card-row-interactive">
        <CardRowContent title={titleWithChevron} {...content} />
      </summary>
      <div className="card-row-details">{details}</div>
    </details>
  );
}

// The text that all three kinds of row share
function CardRowContent({ title, subtitle, rightText }: CardRowProps) {
  return (
    <>
      <span className="card-row-text">
        <span className="card-row-title">{title}</span>
        {subtitle && <span className="card-subtitle">{subtitle}</span>}
      </span>
      {rightText && <span className="card-row-right-text">{rightText}</span>}
    </>
  );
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
