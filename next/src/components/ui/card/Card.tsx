import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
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

export interface EditableCardHeaderProps {
  label: string;
  onEdit: () => void;
}

// Only the header is a button, not the whole card, because the rows under it can have links of their own
export function EditableCardHeader({ label, onEdit }: EditableCardHeaderProps) {
  return (
    <button type="button" aria-label={`Edit ${label}`} className="card-header card-header-interactive" onClick={onEdit}>
      {label}
      <Icon name="edit" className="card-header-icon" />
    </button>
  );
}

export interface ExpandableCardHeaderProps extends CardHeaderProps {
  /** Shown under the header while it is open. */
  details: ReactNode;
  /** Sits beside the chevron, such as "6 tribemates". */
  detailsLabel: string;
}

export function ExpandableCardHeader({ children, details, detailsLabel }: ExpandableCardHeaderProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div>
      <button
        type="button"
        aria-expanded={expanded}
        className="card-header card-header-interactive"
        onClick={() => setExpanded(!expanded)}
      >
        <span className="card-header-content">{children}</span>
        <span className="card-header-toggle">
          {detailsLabel}
          <Icon name="chevron-down" className="card-header-icon" />
        </span>
      </button>
      <CardDrawer open={expanded}>
        <div className="card-header-details">{details}</div>
      </CardDrawer>
    </div>
  );
}

export interface CardHeaderLinkProps {
  href: string;
  /** Grays the link out, such as for a castaway who is out of the game. */
  muted?: boolean;
  children: ReactNode;
}

// For an ExpandableCardHeader's `details`, which lays its links out in wrapping lines
export function CardHeaderLink({ href, muted = false, children }: CardHeaderLinkProps) {
  return (
    <Link to={href} className={`card-header-link ${muted ? 'card-header-link-muted' : ''}`}>
      {children}
    </Link>
  );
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
  subtitle?: ReactNode;
  rightText?: ReactNode;
}

export function CardRow(props: CardRowProps) {
  return <div className="card-row"><CardRowContent {...props} /></div>;
}

export interface ClickableCardRowProps extends CardRowProps {
  href: string;
}

// The whole row is a link
export function ClickableCardRow({ href, ...content }: ClickableCardRowProps) {
  return (
    <Link to={href} className="card-row card-row-interactive">
      <CardRowContent {...content} />
      <Icon name="chevron-right" className="card-icon" />
    </Link>
  );
}

export interface ExpandableCardRowProps extends CardRowProps {
  /** Shown under the row while it is open. */
  details: ReactNode;
}

export function ExpandableCardRow({ title, details, ...content }: ExpandableCardRowProps) {
  const [expanded, setExpanded] = useState(false);
  const titleWithChevron = <>{title}<Icon name="chevron-down" className="card-icon card-row-toggle" /></>;
  return (
    <div>
      <button
        type="button"
        aria-expanded={expanded}
        className="card-row card-row-interactive"
        onClick={() => setExpanded(!expanded)}
      >
        <CardRowContent title={titleWithChevron} {...content} />
      </button>
      <CardDrawer open={expanded}>
        <div className="card-row-details">{details}</div>
      </CardDrawer>
    </div>
  );
}

export interface CardDrawerProps {
  open: boolean;
  children: ReactNode;
}

// The part of an expandable header, row or card that slides open
export function CardDrawer({ open, children }: CardDrawerProps) {
  return (
    <div className={`card-drawer ${open ? 'card-drawer-open' : ''}`}>
      <div className="card-drawer-clip">{children}</div>
    </div>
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
