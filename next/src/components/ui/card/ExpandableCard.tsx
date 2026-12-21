import { useState, type ReactNode } from 'react';
import { Card, CardDrawer, CardFooter } from './Card';

export interface ExpandableCardProps {
  /** Always shown. */
  children: ReactNode;
  /** Slides open under `children`. Without it, the card has no button. */
  more?: ReactNode;
}

// A Card with a "Show all" / "Show less" button that slides the rest of its content open and closed.
export function ExpandableCard({ children, more }: ExpandableCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card>
      {/* One element, so Card doesn't draw a divider above the closed drawer */}
      <div className="expandable-card-content">
        {children}
        {more && <CardDrawer open={expanded}>{more}</CardDrawer>}
      </div>
      {more && (
        <CardFooter expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Show less' : 'Show all'}
        </CardFooter>
      )}
    </Card>
  );
}
