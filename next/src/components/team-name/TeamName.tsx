import './TeamName.css';

export interface TeamNameProps {
  name: string;
  /** Any CSS color, normally one of the --color-player tokens. */
  color: string;
}

// A team's color dot and name. The text takes its font and color from whatever it's placed in.
export function TeamName({ name, color }: TeamNameProps) {
  return (
    <span className="team-name">
      <span className="team-name-dot" style={{ backgroundColor: color }} />
      {name}
    </span>
  );
}
