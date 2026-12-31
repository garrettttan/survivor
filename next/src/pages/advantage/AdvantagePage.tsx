import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import type { NewEventRequest } from 'shared/admin-event';
import type { CastawayRef } from 'shared/castaway';
import type { GameStateResponse } from 'shared/game-state';
import { saveEvent } from '../../api/admin-event';
import { fetchGameState } from '../../api/game-state';
import { validateEvent } from '../../api/validate-event';
import { CastawayPicker } from '../../components/castaway-picker/CastawayPicker';
import { ErrorBanner } from '../../components/error-banner/ErrorBanner';
import { EventFormHeader } from '../../components/event-form-header/EventFormHeader';
import { EventTypePicker } from '../../components/event-type-picker/EventTypePicker';
import { Button, Card } from '../../components/ui';
import { getAdminEpisodeHref } from '../../routes';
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
  const navigate = useNavigate();
  // Made once, so if a save goes through but its response is lost, the server rejects the retry as already held
  const [advantageId] = useState(() => crypto.randomUUID());
  const [castawayId, setCastawayId] = useState<number | null>(null);
  const [name, setName] = useState('');
  // Both are the server's errors for the current castaway and name
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [saveErrors, setSaveErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const hasName = name.trim() !== '';

  useEffect(() => {
    if (castawayId === null || !hasName) return;

    // Responses can arrive out of order, so only the latest values' errors are kept
    let outdated = false;
    // Waits for a pause in typing, because the server replays the whole season for each check
    const timer = setTimeout(async () => {
      const { errors } = await validateEvent(episodeId, toNewEvent(position, castawayId, advantageId, name));
      if (!outdated) setValidationErrors(errors);
    }, VALIDATION_DELAY_MS);
    return () => {
      outdated = true;
      clearTimeout(timer);
    };
  }, [episodeId, position, castawayId, advantageId, name, hasName]);

  // They were about the old castaway or name
  const clearErrors = () => {
    setValidationErrors([]);
    setSaveErrors([]);
  };

  const save = async (savedCastawayId: number) => {
    setSaving(true);
    try {
      const errors = await saveEvent(episodeId, toNewEvent(position, savedCastawayId, advantageId, name));
      if (errors.length > 0) {
        setSaveErrors(errors);
        return;
      }
      // `replace` keeps the form out of the history, so Back doesn't reopen it after saving
      navigate(getAdminEpisodeHref(episodeId), { replace: true });
    } finally {
      // Also runs if the request throws, so Save can be retried
      setSaving(false);
    }
  };

  return (
    <>
      <Card>
        <section aria-labelledby="castaway-heading" className="advantage-field">
          <h2 id="castaway-heading" className="advantage-field-heading">Castaway</h2>
          <CastawayPicker
            castaways={castaways}
            selectedId={castawayId}
            onChange={newCastawayId => {
              setCastawayId(newCastawayId);
              clearErrors();
            }}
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
            onChange={event => {
              setName(event.target.value);
              clearErrors();
            }}
          />
        </section>
      </Card>
      {validationErrors.length > 0
        ? <ErrorBanner title="Can't save yet" errors={validationErrors} />
        : saveErrors.length > 0 && <ErrorBanner title="Saving failed" errors={saveErrors} />}
      <Button
        variant="primary-ground"
        label="Save"
        // A second tap while saving would add the event twice
        disabled={castawayId === null || !hasName || saving || validationErrors.length > 0}
        onClick={() => castawayId !== null && save(castawayId)}
      />
    </>
  );
}

function toNewEvent(position: number, castawayId: number, advantageId: string, name: string): NewEventRequest {
  return {
    position,
    event: { eventType: 'advantage', action: 'found', castawayId, advantage: { id: advantageId, name } },
  };
}
