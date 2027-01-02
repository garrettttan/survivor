import { useState } from 'react';
import type { NewEventRequest } from 'shared/admin-event';
import type { CastawayRef } from 'shared/castaway';
import type { GameEventPayload } from 'shared/game-event';
import type { GameStateResponse } from 'shared/game-state';
import { CastawayPicker } from '../../components/castaway-picker/CastawayPicker';
import { EventForm } from '../../components/event-form/EventForm';
import { EventFormField } from '../../components/event-form-field/EventFormField';
import { EventFormPage } from '../../components/event-form-page/EventFormPage';
import { OptionList, type Option } from '../../components/option-list/OptionList';
import { Switcher, type SwitcherOption } from '../../components/ui';
import './AdvantagePage.css';

const ADVANTAGE_EVENT_TYPES = ['Found', 'Gave away', 'Stolen', 'Played', 'Expired'];

// The types that need someone to hold an advantage
const HOLDER_TYPES = ['Gave away', 'Stolen', 'Played', 'Expired'];

const VALIDATION_DELAY_MS = 300;

export interface AdvantagePageProps {
  episodeId: number;
  /** Where the event goes among the episode's events: 0 is first. */
  position: number;
}

export function AdvantagePage({ episodeId, position }: AdvantagePageProps) {
  const [selectedType, setSelectedType] = useState('Found');

  return (
    <EventFormPage
      episodeId={episodeId}
      position={position}
      title="Advantage"
      typePickerLabel="Advantage event type"
      types={ADVANTAGE_EVENT_TYPES}
      selectedType={selectedType}
      // Also disabled while loading, so they can't be picked before the holders are known
      getDisabledTypes={gameState => (gameState && getHolders(gameState).length > 0 ? [] : HOLDER_TYPES)}
      onSelectType={setSelectedType}
    >
      {gameState => {
        switch (selectedType) {
          case 'Gave away':
          case 'Stolen':
            return (
              <TransferForm
                // Starts a new form when switching between the two types, instead of keeping the last one's picks
                key={selectedType}
                episodeId={episodeId}
                position={position}
                gameState={gameState}
                action={selectedType === 'Stolen' ? 'stole' : 'gave'}
              />
            );
          case 'Played':
            return <PlayedForm episodeId={episodeId} position={position} gameState={gameState} />;
          case 'Expired':
            return <ExpiredForm episodeId={episodeId} position={position} gameState={gameState} />;
          default:
            return <FoundForm episodeId={episodeId} position={position} castaways={gameState.castaways} />;
        }
      }}
    </EventFormPage>
  );
}

interface FoundFormProps {
  episodeId: number;
  position: number;
  castaways: CastawayRef[];
}

// Only adds new advantages. Finding one again, such as a re-hidden idol, isn't built yet.
function FoundForm({ episodeId, position, castaways }: FoundFormProps) {
  // Made once, so if a save goes through but its response is lost, the server rejects the retry as already held
  const [advantageId] = useState(() => crypto.randomUUID());
  const [castawayId, setCastawayId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const complete = castawayId !== null && name.trim() !== '';

  return (
    <EventForm
      episodeId={episodeId}
      newEvent={complete ? toFoundEvent(position, castawayId, advantageId, name) : null}
      validationDelayMs={VALIDATION_DELAY_MS}
    >
      <EventFormField label="Castaway">
        <CastawayPicker
          castaways={castaways}
          selectedId={castawayId}
          onChange={setCastawayId}
        />
      </EventFormField>
      <EventFormField label="Advantage">
        <input
          type="text"
          aria-label="Advantage"
          autoComplete="off"
          placeholder="e.g. Hidden immunity idol (Kele)"
          className="advantage-name-input"
          value={name}
          onChange={event => setName(event.target.value)}
        />
      </EventFormField>
    </EventForm>
  );
}

function toFoundEvent(position: number, castawayId: number, advantageId: string, name: string): NewEventRequest {
  return {
    position,
    event: { eventType: 'advantage', action: 'found', castawayId, advantage: { id: advantageId, name } },
  };
}

type TransferAction = 'gave' | 'stole';

interface TransferFormProps {
  episodeId: number;
  position: number;
  gameState: GameStateResponse;
  action: TransferAction;
}

// An advantage going from its holder to someone else, whether it was given away or stolen
function TransferForm({ episodeId, position, gameState, action }: TransferFormProps) {
  const [holderId, setHolderId] = useState<number | null>(null);
  const [advantageId, setAdvantageId] = useState<string | null>(null);
  const [recipientId, setRecipientId] = useState<number | null>(null);

  const activeCastaways = gameState.castaways.filter(({ eliminated }) => !eliminated);

  const selectHeldAdvantage = (newHolderId: number | null, newAdvantageId: string | null) => {
    setHolderId(newHolderId);
    setAdvantageId(newAdvantageId);
    // The recipient's options leave out the holder
    if (newHolderId === recipientId) setRecipientId(null);
  };

  const complete = holderId !== null && advantageId !== null && recipientId !== null;
  return (
    <EventForm
      episodeId={episodeId}
      newEvent={complete ? toTransferEvent(position, action, holderId, advantageId, recipientId) : null}
    >
      <HeldAdvantageFields
        holderLabel={action === 'gave' ? 'Holder' : 'Stolen from'}
        gameState={gameState}
        holderId={holderId}
        advantageId={advantageId}
        onChange={selectHeldAdvantage}
      />
      <EventFormField label={action === 'gave' ? 'Recipient' : 'Stolen by'}>
        <CastawayPicker
          castaways={activeCastaways.filter(({ id }) => id !== holderId)}
          selectedId={recipientId}
          onChange={setRecipientId}
        />
      </EventFormField>
    </EventForm>
  );
}

type PlayedResult = Extract<GameEventPayload, { action: 'played' }>['result'];

const RESULT_OPTIONS: Option<PlayedResult>[] = [
  { value: 'successful', label: 'Successful' },
  { value: 'neutral', label: 'Neutral' },
  { value: 'wasted', label: 'Wasted' },
];

type PlayedOn = 'self' | 'other';

const PLAYED_ON_OPTIONS: [SwitcherOption<PlayedOn>, SwitcherOption<PlayedOn>] = [
  { value: 'self', label: 'Themselves' },
  { value: 'other', label: 'Someone else' },
];

interface PlayedFormProps {
  episodeId: number;
  position: number;
  gameState: GameStateResponse;
}

function PlayedForm({ episodeId, position, gameState }: PlayedFormProps) {
  const [holderId, setHolderId] = useState<number | null>(null);
  const [advantageId, setAdvantageId] = useState<string | null>(null);
  const [playedOn, setPlayedOn] = useState<PlayedOn>('self');
  const [targetId, setTargetId] = useState<number | null>(null);
  const [result, setResult] = useState<PlayedResult | null>(null);

  const selectHeldAdvantage = (newHolderId: number | null, newAdvantageId: string | null) => {
    setHolderId(newHolderId);
    setAdvantageId(newAdvantageId);
    // The target's options leave out the holder
    if (newHolderId === targetId) setTargetId(null);
  };

  const selectPlayedOn = (newPlayedOn: PlayedOn) => {
    setPlayedOn(newPlayedOn);
    // A null target is saved as played on themselves, so one left over from "Someone else" would be wrong
    if (newPlayedOn === 'self') setTargetId(null);
  };

  const complete = holderId !== null && advantageId !== null && result !== null
    && (playedOn === 'self' || targetId !== null);
  return (
    <EventForm
      episodeId={episodeId}
      newEvent={complete ? toPlayedEvent(position, holderId, advantageId, targetId, result) : null}
    >
      <HeldAdvantageFields
        holderLabel="Holder"
        gameState={gameState}
        holderId={holderId}
        advantageId={advantageId}
        onChange={selectHeldAdvantage}
      />
      <EventFormField label="Played on">
        <Switcher
          aria-label="Played on"
          options={PLAYED_ON_OPTIONS}
          value={playedOn}
          onChange={selectPlayedOn}
          onSurface
        />
        {playedOn === 'other' && (
          <CastawayPicker
            castaways={gameState.castaways.filter(({ id, eliminated }) => !eliminated && id !== holderId)}
            selectedId={targetId}
            onChange={setTargetId}
          />
        )}
      </EventFormField>
      <EventFormField label="Result">
        <OptionList options={RESULT_OPTIONS} selectedValue={result} onSelect={setResult} />
      </EventFormField>
    </EventForm>
  );
}

interface ExpiredFormProps {
  episodeId: number;
  position: number;
  gameState: GameStateResponse;
}

function ExpiredForm({ episodeId, position, gameState }: ExpiredFormProps) {
  const [holderId, setHolderId] = useState<number | null>(null);
  const [advantageId, setAdvantageId] = useState<string | null>(null);

  const selectHeldAdvantage = (newHolderId: number | null, newAdvantageId: string | null) => {
    setHolderId(newHolderId);
    setAdvantageId(newAdvantageId);
  };

  const complete = holderId !== null && advantageId !== null;
  return (
    <EventForm
      episodeId={episodeId}
      newEvent={complete ? toExpiredEvent(position, holderId, advantageId) : null}
    >
      <HeldAdvantageFields
        holderLabel="Holder"
        gameState={gameState}
        holderId={holderId}
        advantageId={advantageId}
        onChange={selectHeldAdvantage}
      />
    </EventForm>
  );
}

interface HeldAdvantageFieldsProps {
  holderLabel: string;
  gameState: GameStateResponse;
  holderId: number | null;
  advantageId: string | null;
  onChange: (holderId: number | null, advantageId: string | null) => void;
}

// Picks a castaway, then one of the advantages they hold
function HeldAdvantageFields({ holderLabel, gameState, holderId, advantageId, onChange }: HeldAdvantageFieldsProps) {
  const getHeldAdvantages = (castawayId: number) => (
    gameState.advantages.filter(advantage => advantage.holderId === castawayId)
  );

  const selectHolder = (newHolderId: number | null) => {
    const held = newHolderId === null ? [] : getHeldAdvantages(newHolderId);
    onChange(newHolderId, held.length === 1 ? held[0].id : null);
  };

  return (
    <>
      <EventFormField label={holderLabel}>
        <CastawayPicker castaways={getHolders(gameState)} selectedId={holderId} onChange={selectHolder} />
      </EventFormField>
      <EventFormField label="Advantage">
        {holderId === null ? (
          <p className="advantage-hint">Pick a holder first to see their advantages.</p>
        ) : (
          <OptionList
            options={getHeldAdvantages(holderId).map(({ id, name }) => ({ value: id, label: name }))}
            selectedValue={advantageId}
            onSelect={newAdvantageId => onChange(holderId, newAdvantageId)}
          />
        )}
      </EventFormField>
    </>
  );
}

/** The castaways still in the game who hold an advantage. */
function getHolders({ castaways, advantages }: GameStateResponse): CastawayRef[] {
  return castaways.filter(({ id, eliminated }) => !eliminated && advantages.some(({ holderId }) => holderId === id));
}

function toTransferEvent(
  position: number,
  action: TransferAction,
  holderId: number,
  advantageId: string,
  recipientId: number,
): NewEventRequest {
  return {
    position,
    // `castawayId` is whoever acted: the giver or the thief
    event: action === 'gave'
      ? { eventType: 'advantage', action, castawayId: holderId, advantageId, recipientId }
      : { eventType: 'advantage', action, castawayId: recipientId, advantageId, stolenFromId: holderId },
  };
}

function toPlayedEvent(
  position: number,
  castawayId: number,
  advantageId: string,
  targetId: number | null,
  result: PlayedResult,
): NewEventRequest {
  return {
    position,
    event: { eventType: 'advantage', action: 'played', castawayId, advantageId, targetId, result },
  };
}

function toExpiredEvent(position: number, castawayId: number, advantageId: string): NewEventRequest {
  return {
    position,
    event: { eventType: 'advantage', action: 'expired', castawayId, advantageId },
  };
}
