import { useEffect } from 'react';
import { EventFormHeader } from '../../components/event-form-header/EventFormHeader';

export interface MomentPageProps {
  episodeId: number;
}

export function MomentPage({ episodeId }: MomentPageProps) {
  useEffect(() => {
    // Navigating without a reload keeps the old scroll position, which would open this page partway down
    window.scrollTo(0, 0);
  }, [episodeId]);

  return (
    <main className="page">
      <EventFormHeader episodeId={episodeId} title="Moment" />
    </main>
  );
}
