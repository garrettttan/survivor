import type { ReactNode } from 'react';
import { TitleHeader } from '../title-header/TitleHeader';

export interface PointsHeaderProps {
  title: ReactNode;
  /** Muted line under the title, such as "1st place". */
  caption: ReactNode;
  points: number;
  /** Set when it sits on the teal page ground instead of a parchment surface. */
  onGround?: boolean;
}

// The top of a page or sheet about one team or castaway: who it is on the left, their point total on the right.
export function PointsHeader({ points, ...rest }: PointsHeaderProps) {
  return <TitleHeader {...rest} rightText={points} rightCaption="points" />;
}
