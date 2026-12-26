import './TribeBadge.css';

export interface TribeBadgeProps {
  name: string;
  /** "#rrggbb", from the season's tribe data. Not used when `eliminated` is set. */
  color: string;
  /** Grays the badge out, for a castaway who is out of the game. */
  eliminated?: boolean;
}

export function TribeBadge({ name, color, eliminated = false }: TribeBadgeProps) {
  if (eliminated) return <span className="tribe-badge tribe-badge-eliminated">{name}</span>;
  return (
    <span className="tribe-badge" style={{ backgroundColor: color, color: getTextColor(color) }}>
      {name}
    </span>
  );
}

// Dark text on light tribe colors, light text on dark ones
export function getTextColor(background: string): string {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(background.slice(i, i + 2), 16));
  // Weighted because the eye sees green as brighter than red, and red as brighter than blue
  const brightness = 0.299 * r + 0.587 * g + 0.114 * b;   // 0 to 255
  return brightness > 140 ? 'var(--color-text)' : 'var(--color-text-on-bg)';
}
