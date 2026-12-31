import { useEffect, useState } from 'react';
import type { NewEventRequest } from 'shared/admin-event';
import type { CastawayRef } from 'shared/castaway';
import type { GameStateResponse } from 'shared/game-state';
import { fetchGameState } from '../../api/game-state';
import { CastawayPicker } from '../../components/castaway-picker/CastawayPicker';
import { EventForm } from '../../components/event-form/EventForm';
import { EventFormHeader } from '../../components/event-form-header/EventFormHeader';
import { EventTypePicker } from '../../components/event-type-picker/EventTypePicker';
import './AdvantagePage.css';

const ADVANTAGE_EVENT_TYPES = ['Found', 'Gave away', 'Stolen', 'Played', 'Expired'];

const VALIDATION_DELAY_MS = 300;

export interface AdvantagePageProps {
  episodeId: number;
  /** Where the event goes among the episode's events: 0 is first. */
  position: number;
}

export function AdvantagePage({ episodeId, position }: AdvantagePageProps) {
  const [gameState, setGameState] = useState<GameStateResponse>();

  useEffect(() => {
    // Navigating without a reload keeps the old scroll position, which would open this page partway down
    window.scrollTo(0, 0);
    fetchGameState(episodeId, position).then(setGameState);
  }, [episodeId, position]);

  return (
    <main className="page">
      <EventFormHeader episodeId={episodeId} title="Advantage" />
      <EventTypePicker
        aria-label="Advantage event type"
        types={ADVANTAGE_EVENT_TYPES}
        // The other types' forms aren't built yet
        selectedType="Found"
      />
      {gameState && <FoundForm episodeId={episodeId} position={position} castaways={gameState.castaways} />}
    </main>
  );
}

interface FoundFormProps {
  episodeId: number;
  position: number;
  castaways: CastawayRef[];
}

// Only adds new advantages. Finding one again, such as a re-hidden idol, needs the game state to list them first.
function FoundForm({ episodeId, position, castaways }: FoundFormProps) {
  // Made once, so if a save goes through but its response is lost, the server rejects the retry as already held
  const [advantageId] = useState(() => crypto.randomUUID());
  const [castawayId, setCastawayId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const complete = castawayId !== null && name.trim() !== '';

  return (
    <EventForm
      episodeId={episodeId}
      newEvent={complete ? toNewEvent(position, castawayId, advantageId, name) : null}
      validationDelayMs={VALIDATION_DELAY_MS}
    >
      <section aria-labelledby="castaway-heading" className="advantage-field">
        <h2 id="castaway-heading" className="advantage-field-heading">Castaway</h2>
        <CastawayPicker
          castaways={castaways}
          selectedId={castawayId}
          onChange={setCastawayId}
        />
      </section>
      <section aria-labelledby="advantage-heading" className="advantage-field">
        <h2 id="advantage-heading" className="advantage-field-heading">Advantage</h2>
        <input
          type="text"
          aria-labelledby="advantage-heading"
          autoComplete="off"
          placeholder="e.g. Hidden immunity idol (Kele)"
          className="advantage-name-input"
          value={name}
          onChange={event => setName(event.target.value)}
        />
      </section>
    </EventForm>
  );
}

function toNewEvent(position: number, castawayId: number, advantageId: string, name: string): NewEventRequest {
  return {
    position,
    event: { eventType: 'advantage', action: 'found', castawayId, advantage: { id: advantageId, name } },
  };
}
