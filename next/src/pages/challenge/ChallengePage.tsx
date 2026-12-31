import { useEffect, useId, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import type { NewEventRequest } from 'shared/admin-event';
import type { GameEventPayload } from 'shared/game-event';
import type { GameStateResponse } from 'shared/game-state';
import type { Tribe } from 'shared/tribe';
import { saveEvent } from '../../api/admin-event';
import { fetchGameState } from '../../api/game-state';
import { validateEvent } from '../../api/validate-event';
import { ErrorBanner } from '../../components/error-banner/ErrorBanner';
import { EventFormHeader } from '../../components/event-form-header/EventFormHeader';
import { EventTypePicker } from '../../components/event-type-picker/EventTypePicker';
import { MultiCastawayPicker } from '../../components/multi-castaway-picker/MultiCastawayPicker';
import { Button, Card, Icon, TileButton, type TileColors } from '../../components/ui';
import { getAdminEpisodeHref } from '../../routes';
import './ChallengePage.css';

const CHALLENGE_FORMATS = ['Tribe', 'Individual', 'Teams'];

type Prize = Extract<GameEventPayload, { eventType: 'challenge' }>['prize'];

const PRIZE_OPTIONS: Option<Prize>[] = [
  { value: 'immunity', label: 'Immunity' },
  { value: 'reward', label: 'Reward' },
  { value: 'both', label: 'Immunity + reward' },
];

const OPTION_COLORS: TileColors = {
  background: 'var(--color-surface-sunken)',
  border: 'var(--color-border)',
  text: 'var(--color-text)',
};

const SELECTED_OPTION_COLORS: TileColors = {
  background: 'var(--color-action)',
  border: 'var(--color-action)',
  text: 'var(--color-on-action)',
};

export interface ChallengePageProps {
  episodeId: number;
  /** Where the event goes among the episode's events: 0 is first. */
  position: number;
}

export function ChallengePage({ episodeId, position }: ChallengePageProps) {
  const [gameState, setGameState] = useState<GameStateResponse>();

  useEffect(() => {
    // Navigating without a reload keeps the old scroll position, which would open this page partway down
    window.scrollTo(0, 0);
    fetchGameState(episodeId, position).then(setGameState);
  }, [episodeId, position]);

  return (
    <main className="page">
      <EventFormHeader episodeId={episodeId} title="Challenge" />
      <EventTypePicker
        aria-label="Challenge format"
        types={CHALLENGE_FORMATS}
        // The other formats' forms aren't built yet
        selectedType="Tribe"
      />
      {gameState && <TribeChallengeForm episodeId={episodeId} position={position} gameState={gameState} />}
    </main>
  );
}

interface TribeChallenge {
  prize: Prize | null;
  firstTribeId: number | null;
  secondTribeId: number | null;
  satOutIds: number[];
  broughtOnRewardIds: number[];
}

const EMPTY_CHALLENGE: TribeChallenge = {
  prize: null,
  firstTribeId: null,
  secondTribeId: null,
  satOutIds: [],
  broughtOnRewardIds: [],
};

interface TribeChallengeFormProps {
  episodeId: number;
  position: number;
  gameState: GameStateResponse;
}

function TribeChallengeForm({ episodeId, position, gameState: { tribes, castaways } }: TribeChallengeFormProps) {
  const navigate = useNavigate();
  const [challenge, setChallenge] = useState(EMPTY_CHALLENGE);
  // Both are the server's errors for the current challenge
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [saveErrors, setSaveErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const { prize, firstTribeId, secondTribeId, satOutIds, broughtOnRewardIds } = challenge;

  useEffect(() => {
    const newEvent = toNewEvent(position, challenge);
    if (!newEvent) return;

    // Responses can arrive out of order, so only the latest challenge's errors are kept
    let outdated = false;
    validateEvent(episodeId, newEvent).then(({ errors }) => {
      if (!outdated) setValidationErrors(errors);
    });
    return () => {
      outdated = true;
    };
  }, [episodeId, position, challenge]);

  const updateChallenge = (changes: Partial<TribeChallenge>) => {
    setChallenge({ ...challenge, ...changes });
    // They were about the old challenge
    setValidationErrors([]);
    setSaveErrors([]);
  };

  const save = async (newEvent: NewEventRequest) => {
    setSaving(true);
    try {
      const errors = await saveEvent(episodeId, newEvent);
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

  const newEvent = toNewEvent(position, challenge);
  return (
    <>
      <Card>
        <Field label="Prize">
          <OptionList
            options={PRIZE_OPTIONS}
            selectedValue={prize}
            // Cleared because an immunity challenge hides the field, and the server rejects anyone left in it
            onSelect={newPrize => updateChallenge({ prize: newPrize, broughtOnRewardIds: [] })}
          />
        </Field>
        <Field label="Winning tribe">
          <OptionList
            options={tribes.map(toTribeOption)}
            selectedValue={firstTribeId}
            onSelect={tribeId => updateChallenge({
              firstTribeId: tribeId,
              secondTribeId: secondTribeId === tribeId ? null : secondTribeId,
            })}
          />
        </Field>
        {/* With two tribes, 2nd place is just losing */}
        {tribes.length >= 3 && (
          <Field label="2nd place tribe" optional>
            <OptionList
              options={tribes.filter(({ id }) => id !== firstTribeId).map(toTribeOption)}
              selectedValue={secondTribeId}
              // Tapping the selected tribe again clears it, because 2nd place is optional
              onSelect={tribeId => updateChallenge({ secondTribeId: secondTribeId === tribeId ? null : tribeId })}
            />
          </Field>
        )}
        <Field label="Sat out" optional>
          <MultiCastawayPicker
            castaways={castaways}
            selectedIds={satOutIds}
            onChange={castawayIds => updateChallenge({ satOutIds: castawayIds })}
          />
        </Field>
        {(prize === 'reward' || prize === 'both') && (
          <Field label="Brought on reward" optional>
            {/* Includes the winners, because the game state doesn't say who is on which tribe. The server rejects them. */}
            <MultiCastawayPicker
              castaways={castaways}
              selectedIds={broughtOnRewardIds}
              onChange={castawayIds => updateChallenge({ broughtOnRewardIds: castawayIds })}
            />
          </Field>
        )}
      </Card>
      {validationErrors.length > 0
        ? <ErrorBanner title="Can't save yet" errors={validationErrors} />
        : saveErrors.length > 0 && <ErrorBanner title="Saving failed" errors={saveErrors} />}
      <Button
        variant="primary-ground"
        label="Save"
        // A second tap while saving would add the event twice
        disabled={!newEvent || saving || validationErrors.length > 0}
        onClick={() => newEvent && save(newEvent)}
      />
    </>
  );
}

/** Null until the prize and the winning tribe are picked. */
function toNewEvent(position: number, challenge: TribeChallenge): NewEventRequest | null {
  const { prize, firstTribeId, secondTribeId, satOutIds, broughtOnRewardIds } = challenge;
  if (prize === null || firstTribeId === null) return null;
  return {
    position,
    event: {
      eventType: 'challenge',
      format: 'tribe',
      prize,
      firstTribeId,
      secondTribeId: secondTribeId ?? undefined,
      satOutIds,
      broughtOnRewardIds,
    },
  };
}

function toTribeOption({ id, name, color }: Tribe): Option<number> {
  return {
    value: id,
    label: <><span className="challenge-tribe-dot" style={{ backgroundColor: color }} />{name}</>,
  };
}

interface FieldProps {
  label: string;
  optional?: boolean;
  children: ReactNode;
}

function Field({ label, optional = false, children }: FieldProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="challenge-field">
      <div className="challenge-field-header">
        <h2 id={headingId} className="challenge-field-heading">{label}</h2>
        {optional && <span className="challenge-field-optional">Optional</span>}
      </div>
      {children}
    </section>
  );
}

interface Option<T> {
  value: T;
  label: ReactNode;
}

interface OptionListProps<T> {
  options: Option<T>[];
  /** Null when nothing is selected. */
  selectedValue: T | null;
  onSelect: (value: T) => void;
}

function OptionList<T extends string | number>({ options, selectedValue, onSelect }: OptionListProps<T>) {
  return (
    <div className="challenge-options">
      {options.map(({ value, label }) => {
        const selected = value === selectedValue;
        return (
          <TileButton
            key={value}
            label={label}
            colors={selected ? SELECTED_OPTION_COLORS : OPTION_COLORS}
            detail={selected && <Icon name="check" className="challenge-option-check" />}
            aria-pressed={selected}
            className="challenge-option"
            onClick={() => onSelect(value)}
          />
        );
      })}
    </div>
  );
}
