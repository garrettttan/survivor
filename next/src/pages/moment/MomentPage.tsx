import { useEffect, useState } from 'react';
import type { CastawayName } from 'shared/castaway';
import type { GameStateResponse } from 'shared/game-state';
import { fetchGameState } from '../../api/game-state';
import { CastawayPicker } from '../../components/castaway-picker/CastawayPicker';
import { EventFormHeader } from '../../components/event-form-header/EventFormHeader';
import { EventTypePicker } from '../../components/event-type-picker/EventTypePicker';
import './MomentPage.css';

const MOMENT_TYPES = ['Cried on camera', 'Had an iconic moment'];

export interface MomentPageProps {
  episodeId: number;
}

export function MomentPage({ episodeId }: MomentPageProps) {
  const [gameState, setGameState] = useState<GameStateResponse>();

  useEffect(() => {
    // Navigating without a reload keeps the old scroll position, which would open this page partway down
    window.scrollTo(0, 0);
    fetchGameState(episodeId).then(setGameState);
  }, [episodeId]);

  return (
    <main className="page">
      <EventFormHeader episodeId={episodeId} title="Moment" />
      <EventTypePicker
        aria-label="Moment type"
        types={MOMENT_TYPES}
        // The iconic moment form isn't built yet
        selectedType="Cried on camera"
      />
      {gameState && <CriedForm castaways={gameState.castaways} />}
    </main>
  );
}

function CriedForm({ castaways }: { castaways: CastawayName[] }) {
  const [castawayId, setCastawayId] = useState<number | null>(null);

  return (
    <section aria-labelledby="castaway-heading" className="moment-castaway">
      <h2 id="castaway-heading" className="moment-castaway-heading">Castaway</h2>
      <CastawayPicker castaways={castaways} selectedId={castawayId} onChange={setCastawayId} />
    </section>
  );
}
