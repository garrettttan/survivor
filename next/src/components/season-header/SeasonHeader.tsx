import './SeasonHeader.css';

// The logos sit outside next/, shared with the current site, so Vite has to be told to bundle them
const logos = import.meta.glob<string>('../../../../logos/*.png', { eager: true, query: '?url', import: 'default' });

export interface SeasonHeaderProps {
  seasonNumber: number;
  /** Left out before the first episode has aired. */
  latestEpisode?: number;
}

export function SeasonHeader({ seasonNumber, latestEpisode }: SeasonHeaderProps) {
  const logo = logos[`../../../../logos/${seasonNumber}.png`];
  return (
    <header className="season-header">
      <div>
        <div className="season-header-eyebrow">Survivor Fantasy</div>
        <h1 className="season-header-title">Season {seasonNumber}</h1>
        {latestEpisode !== undefined && <div className="season-header-status">After episode {latestEpisode}</div>}
      </div>
      {logo && <img src={logo} alt={`Survivor ${seasonNumber} logo`} className="season-header-logo" />}
    </header>
  );
}
