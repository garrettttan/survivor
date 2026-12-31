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
  const navigate = useNavigate();
  const [castawayId, setCastawayId] = useState<number | null>(null);
  // Both are the server's errors for the current castaway
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [saveErrors, setSaveErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (castawayId === null) return;

    // Responses can arrive out of order, so only the latest castaway's errors are kept
    let outdated = false;
    validateEvent(episodeId, toNewEvent(position, castawayId)).then(response => {
      if (!outdated) setValidationErrors(response.errors);
    });
    return () => {
      outdated = true;
    };
  }, [episodeId, position, castawayId]);

  const selectCastaway = (newCastawayId: number | null) => {
    setCastawayId(newCastawayId);
    // They were about the old castaway
    setValidationErrors([]);
    setSaveErrors([]);
  };

  const save = async (savedCastawayId: number) => {
    setSaving(true);
    try {
      const errors = await saveEvent(episodeId, toNewEvent(position, savedCastawayId));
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
        <section aria-labelledby="castaway-heading" className="moment-castaway">
          <h2 id="castaway-heading" className="moment-castaway-heading">Castaway</h2>
          <CastawayPicker castaways={castaways} selectedId={castawayId} onChange={selectCastaway} />
        </section>
      </Card>
      {validationErrors.length > 0
        ? <ErrorBanner title="Can't save yet" errors={validationErrors} />
        : saveErrors.length > 0 && <ErrorBanner title="Saving failed" errors={saveErrors} />}
      <Button
        variant="primary-ground"
        label="Save"
        // A second tap while saving would add the event twice
        disabled={castawayId === null || saving || validationErrors.length > 0}
        onClick={() => castawayId !== null && save(castawayId)}
      />
    </>
  );
}

function toNewEvent(position: number, castawayId: number): NewEventRequest {
  return {
    position,
    event: { eventType: 'moment', momentType: 'cried', castawayId },
  };
}
