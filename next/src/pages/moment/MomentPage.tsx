import { useEffect, useState } from 'react';
import type { NewEventRequest } from 'shared/admin-event';
import type { CastawayName } from 'shared/castaway';
import type { GameStateResponse } from 'shared/game-state';
import { fetchGameState } from '../../api/game-state';
import { validateEvent } from '../../api/validate-event';
import { CastawayPicker } from '../../components/castaway-picker/CastawayPicker';
import { ErrorBanner } from '../../components/error-banner/ErrorBanner';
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
      {gameState && <CriedForm episodeId={episodeId} castaways={gameState.castaways} />}
    </main>
  );
}

interface CriedFormProps {
  episodeId: number;
  castaways: CastawayName[];
}

function CriedForm({ episodeId, castaways }: CriedFormProps) {
  const [castawayId, setCastawayId] = useState<number | null>(null);
  // The server's errors for the current castaway
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  useEffect(() => {
    if (castawayId === null) return;

    // Responses can arrive out of order, so only the latest castaway's errors are kept
    let outdated = false;
    validateEvent(episodeId, toNewEvent(castawayId)).then(response => {
      if (!outdated) setValidationErrors(response.errors);
    });
    return () => {
      outdated = true;
    };
  }, [episodeId, castawayId]);

  const selectCastaway = (newCastawayId: number | null) => {
    setCastawayId(newCastawayId);
    // They were about the old castaway
    setValidationErrors([]);
  };

  return (
    <>
      <section aria-labelledby="castaway-heading" className="moment-castaway">
        <h2 id="castaway-heading" className="moment-castaway-heading">Castaway</h2>
        <CastawayPicker castaways={castaways} selectedId={castawayId} onChange={selectCastaway} />
      </section>
      {validationErrors.length > 0 && <ErrorBanner title="Can't save yet" errors={validationErrors} />}
    </>
  );
}

function toNewEvent(castawayId: number): NewEventRequest {
  return {
    // Always first for now, because the add event sheet doesn't pass on the chosen position yet
    position: 0,
    event: { eventType: 'moment', momentType: 'cried', castawayId },
  };
}
