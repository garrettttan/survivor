import { useState } from 'react';
import type { NewEventRequest } from 'shared/admin-event';
import type { CastawayRef } from 'shared/castaway';
import type { GameStateResponse } from 'shared/game-state';
import { CastawayPicker } from '../../components/castaway-picker/CastawayPicker';
import { EventForm } from '../../components/event-form/EventForm';
import { EventFormField } from '../../components/event-form-field/EventFormField';
import { EventFormPage } from '../../components/event-form-page/EventFormPage';
import { OptionList } from '../../components/option-list/OptionList';
import './AdvantagePage.css';

const ADVANTAGE_EVENT_TYPES = ['Found', 'Gave away', 'Stolen', 'Played', 'Expired'];

// The other types' forms aren't built yet, so tapping them does nothing
const BUILT_TYPES = ['Found', 'Gave away', 'Stolen'];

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
      getDisabledTypes={gameState => (gameState && getHolders(gameState).length > 0 ? [] : ['Gave away', 'Stolen'])}
      onSelectType={type => BUILT_TYPES.includes(type) && setSelectedType(type)}
    >
      {gameState => {
        switch (selectedType) {
          case 'Gave away':
            return <GaveAwayForm episodeId={episodeId} position={position} gameState={gameState} />;
          case 'Stolen':
            return <StolenForm episodeId={episodeId} position={position} gameState={gameState} />;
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

interface GaveAwayFormProps {
  episodeId: number;
  position: number;
  gameState: GameStateResponse;
}

function GaveAwayForm({ episodeId, position, gameState }: GaveAwayFormProps) {
  const { castaways, advantages } = gameState;
  const [holderId, setHolderId] = useState<number | null>(null);
  const [advantageId, setAdvantageId] = useState<string | null>(null);
  const [recipientId, setRecipientId] = useState<number | null>(null);

  const activeCastaways = castaways.filter(({ eliminated }) => !eliminated);
  const getHeldAdvantages = (castawayId: number) => advantages.filter(advantage => advantage.holderId === castawayId);

  const selectHolder = (newHolderId: number | null) => {
    const held = newHolderId === null ? [] : getHeldAdvantages(newHolderId);
    setHolderId(newHolderId);
    setAdvantageId(held.length === 1 ? held[0].id : null);
    // The recipient's options leave out the holder
    if (newHolderId === recipientId) setRecipientId(null);
  };

  const complete = holderId !== null && advantageId !== null && recipientId !== null;
  return (
    <EventForm
      episodeId={episodeId}
      newEvent={complete ? toGaveEvent(position, holderId, advantageId, recipientId) : null}
    >
      <EventFormField label="Holder">
        <CastawayPicker castaways={getHolders(gameState)} selectedId={holderId} onChange={selectHolder} />
      </EventFormField>
      <EventFormField label="Advantage">
        {holderId === null ? (
          <p className="advantage-hint">Pick a holder first to see their advantages.</p>
        ) : (
          <OptionList
            options={getHeldAdvantages(holderId).map(({ id, name }) => ({ value: id, label: name }))}
            selectedValue={advantageId}
            onSelect={setAdvantageId}
          />
        )}
      </EventFormField>
      <EventFormField label="Recipient">
        <CastawayPicker
          castaways={activeCastaways.filter(({ id }) => id !== holderId)}
          selectedId={recipientId}
          onChange={setRecipientId}
        />
      </EventFormField>
    </EventForm>
  );
}

interface StolenFormProps {
  episodeId: number;
  position: number;
  gameState: GameStateResponse;
}

function StolenForm({ episodeId, position, gameState }: StolenFormProps) {
  const { castaways, advantages } = gameState;
  const [thiefId, setThiefId] = useState<number | null>(null);
  const [holderId, setHolderId] = useState<number | null>(null);
  const [advantageId, setAdvantageId] = useState<string | null>(null);

  const activeCastaways = castaways.filter(({ eliminated }) => !eliminated);
  const getHeldAdvantages = (castawayId: number) => advantages.filter(advantage => advantage.holderId === castawayId);

  const selectHolder = (newHolderId: number | null) => {
    const held = newHolderId === null ? [] : getHeldAdvantages(newHolderId);
    setHolderId(newHolderId);
    setAdvantageId(held.length === 1 ? held[0].id : null);
  };

  const selectThief = (newThiefId: number | null) => {
    setThiefId(newThiefId);
    // The holder's options leave out the thief
    if (newThiefId === holderId) selectHolder(null);
  };

  const complete = thiefId !== null && holderId !== null && advantageId !== null;
  return (
    <EventForm
      episodeId={episodeId}
      newEvent={complete ? toStoleEvent(position, thiefId, advantageId, holderId) : null}
    >
      <EventFormField label="Stolen by">
        <CastawayPicker castaways={activeCastaways} selectedId={thiefId} onChange={selectThief} />
      </EventFormField>
      <EventFormField label="Stolen from">
        <CastawayPicker
          castaways={getHolders(gameState).filter(({ id }) => id !== thiefId)}
          selectedId={holderId}
          onChange={selectHolder}
        />
      </EventFormField>
      <EventFormField label="Advantage">
        {holderId === null ? (
          <p className="advantage-hint">Pick a holder first to see their advantages.</p>
        ) : (
          <OptionList
            options={getHeldAdvantages(holderId).map(({ id, name }) => ({ value: id, label: name }))}
            selectedValue={advantageId}
            onSelect={setAdvantageId}
          />
        )}
      </EventFormField>
    </EventForm>
  );
}

/** The castaways still in the game who hold an advantage. */
function getHolders({ castaways, advantages }: GameStateResponse): CastawayRef[] {
  return castaways.filter(({ id, eliminated }) => !eliminated && advantages.some(({ holderId }) => holderId === id));
}

function toGaveEvent(
  position: number,
  castawayId: number,
  advantageId: string,
  recipientId: number,
): NewEventRequest {
  return {
    position,
    event: { eventType: 'advantage', action: 'gave', castawayId, advantageId, recipientId },
  };
}

function toStoleEvent(
  position: number,
  castawayId: number,
  advantageId: string,
  stolenFromId: number,
): NewEventRequest {
  return {
    position,
    event: { eventType: 'advantage', action: 'stole', castawayId, advantageId, stolenFromId },
  };
}
