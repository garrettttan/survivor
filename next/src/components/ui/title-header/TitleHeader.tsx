import type { ReactNode } from 'react';
import './TitleHeader.css';

export interface TitleHeaderProps {
  title: ReactNode;
  /** Muted line under the title. */
  caption: ReactNode;
  /** As large as the title, such as a point total. */
  rightText?: ReactNode;
  /** Muted text on the right, under `rightText` if there is one. */
  rightCaption: ReactNode;
  /** Set when it sits on the teal page ground instead of a parchment surface. */
  onGround?: boolean;
}

// The top of a page or sheet: what it is about on the left, one key detail on the right.
export function TitleHeader({ title, caption, rightText, rightCaption, onGround = false }: TitleHeaderProps) {
  return (
    <div className={`title-header ${onGround ? 'title-header-on-ground' : ''}`}>
      <div>
        <h1 className="title-header-title">{title}</h1>
        <div className="title-header-caption">{caption}</div>
      </div>
      <div className="title-header-right">
        {rightText !== undefined && <div className="title-header-right-text">{rightText}</div>}
        <div className="title-header-caption">{rightCaption}</div>
      </div>
    </div>
  );
}
