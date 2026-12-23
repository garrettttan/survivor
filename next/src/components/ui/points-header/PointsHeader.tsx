import type { ReactNode } from 'react';
import './PointsHeader.css';

export interface PointsHeaderProps {
  title: ReactNode;
  /** Muted line under the title, such as "1st place". */
  caption: ReactNode;
  points: number;
  /** Set when it sits on the teal page ground instead of a parchment surface. */
  onGround?: boolean;
}

// The top of a page or sheet about one team or castaway: who it is on the left, their point total on the right.
export function PointsHeader({ title, caption, points, onGround = false }: PointsHeaderProps) {
  return (
    <div className={`points-header ${onGround ? 'points-header-on-ground' : ''}`}>
      <div>
        <h1 className="points-header-title">{title}</h1>
        <div className="points-header-caption">{caption}</div>
      </div>
      <div className="points-header-total">
        <div className="points-header-points">{points}</div>
        <div className="points-header-caption">points</div>
      </div>
    </div>
  );
}
