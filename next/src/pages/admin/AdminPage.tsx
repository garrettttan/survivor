import { useEffect, useState } from 'react';
import type { AdminHomeResponse } from 'shared/admin-home';
import { fetchAdminHome } from '../../api/admin-home';
import { NewEpisodeSheet } from '../../components/new-episode-sheet/NewEpisodeSheet';
import { Button, Card, ClickableCardRow } from '../../components/ui';
import { getAdminEpisodeHref } from '../../routes';
import './AdminPage.css';

export function AdminPage() {
  const [homeData, setHomeData] = useState<AdminHomeResponse>();
  const [newEpisodeOpen, setNewEpisodeOpen] = useState(false);

  useEffect(() => {
    fetchAdminHome().then(setHomeData);
  }, []);

  if (!homeData) {
    return (
      <main className="page">
        <h1>Loading</h1>
      </main>
    );
  }

  return (
    <main className="page">
      <header className="admin-header">
        <h1 className="admin-title">Admin</h1>
        {/* Does nothing until the season picker is built */}
        <Button
          variant="secondary-ground"
          label={`Season ${homeData.seasonNumber}`}
          icon="chevron-down"
          className="admin-season-button"
        />
      </header>
      <Button variant="primary-ground" label="Add episode" onClick={() => setNewEpisodeOpen(true)} />
      <section aria-labelledby="episodes-heading" className="page-section">
        <h2 id="episodes-heading" className="page-section-heading">Episodes</h2>
        <Card>
          {homeData.episodes.map(({ id, number, title, events }) => (
            <ClickableCardRow
              key={id}
              title={`${number}. ${title}`}
              subtitle={events.join(' · ')}
              href={getAdminEpisodeHref(id)}
            />
          ))}
        </Card>
      </section>
      {newEpisodeOpen && (
        <NewEpisodeSheet
          // Episodes come newest first. The first episode of a season has none before it.
          nextNumber={(homeData.episodes[0]?.number ?? 0) + 1}
          onClose={() => setNewEpisodeOpen(false)}
        />
      )}
    </main>
  );
}
