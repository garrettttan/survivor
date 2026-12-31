import { useEffect, useState } from 'react';
import type { NewEventRequest } from 'shared/admin-event';
import type { CastawayRef } from 'shared/castaway';
import type { GameStateResponse } from 'shared/game-state';
import { fetchGameState } from '../../api/game-state';
import { CastawayPicker } from '../../components/castaway-picker/CastawayPicker';
import { EventForm } from '../../components/event-form/EventForm';
import { EventFormHeader } from '../../components/event-form-header/EventFormHeader';
import { EventTypePicker } from '../../components/event-type-picker/EventTypePicker';
import './MomentPage.css';

const MOMENT_TYPES = ['Cried on camera', 'Had an iconic moment'];

export interface MomentPageProps {
  episodeId: number;
  /** Where the event goes among the episode's events: 0 is first. */
  position: number;
}

export function MomentPage({ episodeId, position }: MomentPageProps) {
  const [gameState, setGameState] = useState<GameStateResponse>();

  useEffect(() => {
    // Navigating without a reload keeps the old scroll position, which would open this page partway down
    window.scrollTo(0, 0);
    fetchGameState(episodeId, position).then(setGameState);
  }, [episodeId, position]);

  return (
    <main className="page">
      <EventFormHeader episodeId={episodeId} title="Moment" />
      <EventTypePicker
        aria-label="Moment type"
        types={MOMENT_TYPES}
        // The iconic moment form isn't built yet
        selectedType="Cried on camera"
      />
      {gameState && <CriedForm episodeId={episodeId} position={position} castaways={gameState.castaways} />}
    </main>
  );
}

interface CriedFormProps {
  episodeId: number;
  position: number;
  castaways: CastawayRef[];
}

function CriedForm({ episodeId, position, castaways }: CriedFormProps) {
  const [castawayId, setCastawayId] = useState<number | null>(null);

  return (
    <EventForm episodeId={episodeId} newEvent={castawayId === null ? null : toNewEvent(position, castawayId)}>
      <section aria-labelledby="castaway-heading" className="moment-castaway">
        <h2 id="castaway-heading" className="moment-castaway-heading">Castaway</h2>
        <CastawayPicker castaways={castaways} selectedId={castawayId} onChange={setCastawayId} />
      </section>
    </EventForm>
  );
}

function toNewEvent(position: number, castawayId: number): NewEventRequest {
  return {
    position,
    event: { eventType: 'moment', momentType: 'cried', castawayId },
  };
}
