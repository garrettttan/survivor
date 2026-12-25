import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Button, Icon } from '../../components/ui';
import { getAdminEpisodeHref } from '../../routes';
import './TribeChangePage.css';

const TRIBE_CHANGE_TYPES = ['Starting tribes', 'Swap', 'Move', 'Merge'];

export interface TribeChangePageProps {
  episodeId: number;
}

export function TribeChangePage({ episodeId }: TribeChangePageProps) {
  const navigate = useNavigate();

  useEffect(() => {
    // Navigating without a reload keeps the old scroll position, which would open this page partway down
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className="page">
      <header className="tribe-change-header">
        <Button
          variant="secondary-ground"
          icon="arrow-left"
          aria-label="Back to episode"
          onClick={() => navigate(getAdminEpisodeHref(episodeId))}
        />
        <h1 className="tribe-change-title">Tribe change</h1>
      </header>
      <TypePicker />
    </main>
  );
}

function TypePicker() {
  return (
    <div role="radiogroup" aria-label="Tribe change type" className="tribe-change-types">
      {TRIBE_CHANGE_TYPES.map(type => {
        // The other types do nothing until their forms are built
        const selected = type === 'Starting tribes';
        return (
          <button key={type} type="button" role="radio" aria-checked={selected} className="tribe-change-type">
            {type}
            {selected && <Icon name="check" />}
          </button>
        );
      })}
    </div>
  );
}
