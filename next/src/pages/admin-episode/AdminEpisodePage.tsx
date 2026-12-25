import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import type { AdminEpisodeResponse } from 'shared/admin-episode';
import { fetchAdminEpisode } from '../../api/admin-episode';
import { EpisodeHeader } from '../../components/episode-header/EpisodeHeader';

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
    </main>
  );
}
