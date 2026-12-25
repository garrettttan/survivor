import type { EpisodeResponse } from 'shared/episode';
import { Button, TitleHeader } from '../ui';
import './EpisodeHeader.css';

export interface EpisodeHeaderProps {
  /** Null when there is no such episode. */
  episode: Pick<EpisodeResponse, 'number' | 'title' | 'airDate'> | null;
  onBack: () => void;
}

export function EpisodeHeader({ episode, onBack }: EpisodeHeaderProps) {
  return (
    <header className="episode-header">
      <Button variant="secondary-ground" icon="arrow-left" aria-label="Back" onClick={onBack} />
      {episode ? (
        <TitleHeader
          title={`Episode ${episode.number}`}
          caption={episode.title}
          rightCaption={<AirDate airDate={episode.airDate} />}
          onGround
        />
      ) : (
        <h1 className="episode-not-found">Episode not found</h1>
      )}
    </header>
  );
}

function AirDate({ airDate }: { airDate: string }) {
  // A date-only string parses as midnight UTC, which is the day before in US time zones
  const monthAndDay = new Date(airDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  return (
    <time dateTime={airDate} className="episode-date">
      <span className="episode-month-and-day">{monthAndDay}</span>
      {airDate.slice(0, 4)}
    </time>
  );
}
