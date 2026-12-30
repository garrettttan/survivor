import { useNavigate } from 'react-router';
import { getAdminEpisodeHref } from '../../routes';
import { Button } from '../ui';
import './EventFormHeader.css';

export interface EventFormHeaderProps {
  episodeId: number;
  /** The event type, such as "Tribe change". */
  title: string;
}

// The top of a page for adding an event to an episode
export function EventFormHeader({ episodeId, title }: EventFormHeaderProps) {
  const navigate = useNavigate();
  return (
    <header className="event-form-header">
      <Button
        variant="secondary-ground"
        icon="arrow-left"
        aria-label="Back to episode"
        onClick={() => navigate(getAdminEpisodeHref(episodeId))}
      />
      <h1 className="event-form-title">{title}</h1>
    </header>
  );
}
