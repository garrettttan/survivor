import { useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { Card, CardFooter } from './Card';
import './ExpandableCard.css';

export interface ExpandableCardProps {
  /** Whether there is more to show. Without it, the card has no button. */
  canExpand: boolean;
  /** Returns the card's content. `showAll` stays true until the closing animation has covered the extra content. */
  children: (showAll: boolean) => ReactNode;
}

// A Card with a "Show all" / "Show less" button that slides its content open and closed.
export function ExpandableCard({ canExpand, children }: ExpandableCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const clipRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<Animation>(null);

  // Every step here runs before the browser paints, so only the animation is ever seen
  function toggle() {
    const clip = clipRef.current!;
    const willExpand = !expanded;

    // Mid-animation this is the current height, so a second tap reverses smoothly
    const from = clip.getBoundingClientRect().height;
    animationRef.current?.cancel();

    // Render the final content to measure it. The clip holds its height so the page can't shrink and scroll.
    clip.style.height = `${from}px`;
    flushSync(() => {
      setExpanded(willExpand);
      setShowAll(willExpand);
    });
    const to = contentRef.current!.getBoundingClientRect().height;
    flushSync(() => setShowAll(true));

    const { transitionDuration, transitionTimingFunction } = getComputedStyle(clip);
    const animation = clip.animate([{ height: `${from}px` }, { height: `${to}px` }], {
      duration: parseFloat(transitionDuration) * 1000,   // computed durations are always in seconds
      easing: transitionTimingFunction,
    });
    clip.style.height = '';
    // flushSync removes the extra content before the next paint; otherwise it could flash back
    animation.onfinish = () => flushSync(() => setShowAll(willExpand));
    animationRef.current = animation;
  }

  return (
    <Card>
      <div ref={clipRef} className="expandable-card-clip">
        <div ref={contentRef}>{children(showAll)}</div>
      </div>
      {canExpand && (
        <CardFooter expanded={expanded} onClick={toggle}>{expanded ? 'Show less' : 'Show all'}</CardFooter>
      )}
    </Card>
  );
}
