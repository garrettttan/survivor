import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import type { AdminEpisodeResponse } from 'shared/admin-episode';
import { fetchAdminEpisode } from '../../api/admin-episode';
import { AddEventSheet } from '../../components/add-event-sheet/AddEventSheet';
import { EpisodeHeader } from '../../components/episode-header/EpisodeHeader';
import { EventGroupCard } from '../../components/event-group-card/EventGroupCard';
import { Button } from '../../components/ui';
import './AdminEpisodePage.css';

export interface AdminEpisodePageProps {
  episodeId: number;
}

export function AdminEpisodePage({ episodeId }: AdminEpisodePageProps) {
  // Undefined while loading, null when there is no such episode
  const [episode, setEpisode] = useState<AdminEpisodeResponse | null>();
  const navigate = useNavigate();

  useEffect(() => {
    // Navigating without a reload keeps the old scroll position, which would open this page partway down
    window.scrollTo(0, 0);
    fetchAdminEpisode(episodeId).then(setEpisode);
  }, [episodeId]);

  if (episode === undefined) {
    return (
      <main className="page">
        <h1>Loading</h1>
      </main>
    );
  }

  return (
    <main className="page">
      <EpisodeHeader episode={episode} onBack={() => navigate('/admin')} />
      {episode && <AdminEpisodeContent episode={episode} />}
    </main>
  );
}

function AdminEpisodeContent({ episode: { id, eventGroups } }: { episode: AdminEpisodeResponse }) {
  const [addingEvent, setAddingEvent] = useState(false);

  return (
    <>
      <div className="admin-episode-actions">
        {/* Does nothing until the details form is built */}
        <Button variant="secondary-ground" label="Edit details" />
        <Button variant="primary-ground" label="Add event" onClick={() => setAddingEvent(true)} />
      </div>
      <section aria-labelledby="events-heading" className="page-section">
        <div className="admin-episode-events-header">
          <h2 id="events-heading" className="page-section-heading">Events</h2>
          {/* Does nothing until reordering is built */}
          <Button variant="secondary-ground" label="Reorder" className="admin-episode-reorder" />
        </div>
        {eventGroups.map((group, i) => (
          // Does nothing until the event forms are built
          <EventGroupCard key={i} group={group} onEdit={() => {}} />
        ))}
      </section>
      {addingEvent && (
        <AddEventSheet
          episodeId={id}
          eventLabels={eventGroups.map(({ label }) => label)}
          onClose={() => setAddingEvent(false)}
        />
      )}
    </>
  );
}
