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
const BUILT_TYPES = ['Found', 'Gave away'];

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
      onSelectType={type => BUILT_TYPES.includes(type) && setSelectedType(type)}
    >
      {gameState => (selectedType === 'Found'
        ? <FoundForm episodeId={episodeId} position={position} castaways={gameState.castaways} />
        : <GaveAwayForm episodeId={episodeId} position={position} gameState={gameState} />)}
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

function GaveAwayForm({ episodeId, position, gameState: { castaways, advantages } }: GaveAwayFormProps) {
  const [holderId, setHolderId] = useState<number | null>(null);
  const [advantageId, setAdvantageId] = useState<string | null>(null);
  const [recipientId, setRecipientId] = useState<number | null>(null);

  const activeCastaways = castaways.filter(({ eliminated }) => !eliminated);
  const getHeldAdvantages = (castawayId: number) => advantages.filter(advantage => advantage.holderId === castawayId);
  const holders = activeCastaways.filter(({ id }) => getHeldAdvantages(id).length > 0);

  const selectHolder = (newHolderId: number | null) => {
    const held = newHolderId === null ? [] : getHeldAdvantages(newHolderId);
    setHolderId(newHolderId);
    setAdvantageId(held.length === 1 ? held[0].id : null);
    // The recipient's options leave out the holder
    if (newHolderId === recipientId) setRecipientId(null);
  };

  if (holders.length === 0) {
    return (
      <EventForm episodeId={episodeId} newEvent={null}>
        <div className="advantage-no-holders">
          <p className="advantage-no-holders-title">Nobody holds an advantage yet</p>
          <p className="advantage-hint">Log a Found event first, or pick Found above.</p>
        </div>
      </EventForm>
    );
  }

  const complete = holderId !== null && advantageId !== null && recipientId !== null;
  return (
    <EventForm
      episodeId={episodeId}
      newEvent={complete ? toGaveEvent(position, holderId, advantageId, recipientId) : null}
    >
      <EventFormField label="Holder">
        <CastawayPicker castaways={holders} selectedId={holderId} onChange={selectHolder} />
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
