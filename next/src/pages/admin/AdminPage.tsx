import { useEffect, useState } from 'react';
import type { AdminHomeResponse } from 'shared/admin-home';
import { fetchAdminHome } from '../../api/admin-home';
import { Button, Card, CardRow } from '../../components/ui';
import './AdminPage.css';

export function AdminPage() {
  const [homeData, setHomeData] = useState<AdminHomeResponse>();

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
      {/* Does nothing until episode entry is built */}
      <Button variant="primary-ground" label="Log new episode" />
      <section aria-labelledby="episodes-heading" className="page-section">
        <h2 id="episodes-heading" className="page-section-heading">Episodes</h2>
        <Card>
          {/* Not links until episode editing is built */}
          {homeData.episodes.map(({ id, number, title, events }) => (
            <CardRow key={id} title={`${number}. ${title}`} subtitle={events.join(' · ')} />
          ))}
        </Card>
      </section>
    </main>
  );
}
