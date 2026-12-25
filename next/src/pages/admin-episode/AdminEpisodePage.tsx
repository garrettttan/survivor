import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import type { AdminEpisodeResponse } from 'shared/admin-episode';
import { fetchAdminEpisode } from '../../api/admin-episode';
import { EpisodeHeader } from '../../components/episode-header/EpisodeHeader';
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
      {episode && <AdminEpisodeContent />}
    </main>
  );
}

function AdminEpisodeContent() {
  return (
    <div className="admin-episode-actions">
      {/* Neither does anything until its form is built */}
      <Button variant="secondary-ground" label="Edit details" />
      <Button variant="primary-ground" label="Add event" />
    </div>
  );
}
