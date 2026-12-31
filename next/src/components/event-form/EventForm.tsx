import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import type { NewEventRequest } from 'shared/admin-event';
import { saveEvent } from '../../api/admin-event';
import { validateEvent } from '../../api/validate-event';
import { getAdminEpisodeHref } from '../../routes';
import { ErrorBanner } from '../error-banner/ErrorBanner';
import { Button, Card } from '../ui';

/** The server's errors, with the event they're about so they can be hidden once it changes. */
interface EventErrors {
  eventJson: string | null;
  errors: string[];
}

const NO_ERRORS: EventErrors = { eventJson: null, errors: [] };

export interface EventFormProps {
  episodeId: number;
  /** Null until the form is complete enough to save. */
  newEvent: NewEventRequest | null;
  /** Shown while `newEvent` is null, for forms where it isn't obvious what's missing. */
  incompleteError?: string;
  /** For forms with a text field, to wait for a pause in typing. The server replays the whole season for each check. */
  validationDelayMs?: number;
  /** The form's fields, shown in one card. */
  children: ReactNode;
}

// Validates an event as its fields change, and saves it. Each event type's form passes in its own fields.
export function EventForm({
  episodeId, newEvent, incompleteError, validationDelayMs = 0, children,
}: EventFormProps) {
  const navigate = useNavigate();
  const [validation, setValidation] = useState(NO_ERRORS);
  const [failedSave, setFailedSave] = useState(NO_ERRORS);
  const [saving, setSaving] = useState(false);
  // Forms make a new object on every render, so events are compared by their contents
  const eventJson = newEvent && JSON.stringify(newEvent);

  useEffect(() => {
    if (eventJson === null) return;

    // Responses can arrive out of order, so only the latest event's errors are kept
    let outdated = false;
    const timer = setTimeout(async () => {
      const { errors } = await validateEvent(episodeId, JSON.parse(eventJson));
      if (!outdated) setValidation({ eventJson, errors });
    }, validationDelayMs);
    return () => {
      outdated = true;
      clearTimeout(timer);
    };
  }, [episodeId, eventJson, validationDelayMs]);

  const getCurrentErrors = (result: EventErrors) => (result.eventJson === eventJson ? result.errors : []);
  const saveErrors = getCurrentErrors(failedSave);
  const validationErrors = newEvent === null && incompleteError
    ? [incompleteError]
    : getCurrentErrors(validation);

  const save = async (savedEvent: NewEventRequest) => {
    setSaving(true);
    try {
      const errors = await saveEvent(episodeId, savedEvent);
      if (errors.length > 0) {
        setFailedSave({ eventJson, errors });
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
      <Card>{children}</Card>
      {validationErrors.length > 0
        ? <ErrorBanner title="Can't save yet" errors={validationErrors} />
        : saveErrors.length > 0 && <ErrorBanner title="Saving failed" errors={saveErrors} />}
      <Button
        variant="primary-ground"
        label="Save"
        // A second tap while saving would add the event twice
        disabled={newEvent === null || saving || validationErrors.length > 0}
        onClick={() => newEvent && save(newEvent)}
      />
    </>
  );
}
