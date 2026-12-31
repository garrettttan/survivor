import { useEffect, useState } from 'react';
import type { NewEventRequest } from 'shared/admin-event';
import type { GameStateResponse } from 'shared/game-state';
import type { Tribe } from 'shared/tribe';
import { fetchGameState } from '../../api/game-state';
import { EventForm } from '../../components/event-form/EventForm';
import { EventFormHeader } from '../../components/event-form-header/EventFormHeader';
import { EventTypePicker } from '../../components/event-type-picker/EventTypePicker';
import { getTextColor } from '../../components/tribe-badge/TribeBadge';
import { TileButton, type TileColors } from '../../components/ui';
import './TribeChangePage.css';

const TRIBE_CHANGE_TYPES = ['Starting tribes', 'Swap', 'Move', 'Merge'];

const NO_TRIBE_COLORS: TileColors = {
  background: 'var(--color-surface-strong)',
  border: 'var(--color-border)',
  text: 'var(--color-text)',
};

const UNPLACED_COLORS: TileColors = {
  background: 'var(--color-surface)',
  border: 'var(--color-error)',
  text: 'var(--color-text)',
};

/** Tribe IDs by castaway ID. Null is "No tribe", and castaways who aren't placed yet are left out. */
type Placements = ReadonlyMap<number, number | null>;

export interface TribeChangePageProps {
  episodeId: number;
  /** Where the event goes among the episode's events: 0 is first. */
  position: number;
}

export function TribeChangePage({ episodeId, position }: TribeChangePageProps) {
  const [gameState, setGameState] = useState<GameStateResponse>();

  useEffect(() => {
    // Navigating without a reload keeps the old scroll position, which would open this page partway down
    window.scrollTo(0, 0);
    fetchGameState(episodeId, position).then(setGameState);
  }, [episodeId, position]);

  return (
    <main className="page">
      <EventFormHeader episodeId={episodeId} title="Tribe change" />
      <EventTypePicker
        aria-label="Tribe change type"
        types={TRIBE_CHANGE_TYPES}
        // The other types' forms aren't built yet
        selectedType="Starting tribes"
      />
      {gameState && <StartingTribesForm episodeId={episodeId} position={position} gameState={gameState} />}
    </main>
  );
}

interface StartingTribesFormProps {
  episodeId: number;
  position: number;
  gameState: GameStateResponse;
}

function StartingTribesForm({ episodeId, position, gameState: { tribes, castaways } }: StartingTribesFormProps) {
  const [placements, setPlacements] = useState<Placements>(new Map());
  // The tribe that tapping a castaway puts them on. Starts on "No tribe" if the season has no tribes yet.
  const [selectedTribeId, setSelectedTribeId] = useState<number | null>(tribes[0]?.id ?? null);
  const allPlaced = placements.size === castaways.length;

  const togglePlacement = (castawayId: number) => {
    const newPlacements = new Map(placements);
    if (placements.get(castawayId) === selectedTribeId) {
      newPlacements.delete(castawayId);
    } else {
      newPlacements.set(castawayId, selectedTribeId);
    }
    setPlacements(newPlacements);
  };

  return (
    <EventForm
      episodeId={episodeId}
      // The server would return a separate error for each unplaced castaway, so the form shows its own single error instead
      newEvent={allPlaced ? toNewEvent(position, placements) : null}
      incompleteError="All castaways must be placed"
    >
      <section aria-labelledby="placements-heading" className="placements">
        <h2 id="placements-heading" className="placements-heading">Placements</h2>
        <TribePicker
          tribes={tribes}
          placements={placements}
          selectedTribeId={selectedTribeId}
          onSelect={setSelectedTribeId}
        />
        <div className="placement-grid">
          {castaways.map(({ id, shortName }) => {
            const tribeId = placements.get(id);
            return (
              <CastawayTile
                key={id}
                name={shortName}
                tribeId={tribeId}
                tribe={tribes.find(tribe => tribe.id === tribeId)}
                onClick={() => togglePlacement(id)}
              />
            );
          })}
        </div>
      </section>
    </EventForm>
  );
}

function toNewEvent(position: number, placements: Placements): NewEventRequest {
  return {
    position,
    event: {
      eventType: 'tribeChange',
      tribeChangeType: 'start',
      placements: Array.from(placements, ([castawayId, tribeId]) => ({ castawayId, tribeId })),
    },
  };
}

interface TribePickerProps {
  tribes: Tribe[];
  placements: Placements;
  /** Null when "No tribe" is selected. */
  selectedTribeId: number | null;
  onSelect: (tribeId: number | null) => void;
}

function TribePicker({ tribes, placements, selectedTribeId, onSelect }: TribePickerProps) {
  const placedTribeIds = [...placements.values()];
  const countPlaced = (tribeId: number | null) => placedTribeIds.filter(id => id === tribeId).length;

  return (
    <div role="group" aria-label="Tribe" className="tribe-picker">
      {tribes.map(({ id, name, color }) => {
        const selected = id === selectedTribeId;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={selected}
            className="tribe-picker-option"
            style={selected ? getTribeStyle(color) : undefined}
            onClick={() => onSelect(id)}
          >
            <span className="tribe-picker-dot" style={{ backgroundColor: selected ? 'currentColor' : color }} />
            {name} <span>{countPlaced(id)}</span>
          </button>
        );
      })}
      <button
        type="button"
        aria-pressed={selectedTribeId === null}
        className="tribe-picker-option tribe-picker-option-none"
        onClick={() => onSelect(null)}
      >
        No tribe <span>{countPlaced(null)}</span>
      </button>
    </div>
  );
}

interface CastawayTileProps {
  name: string;
  /** Null for "No tribe", undefined when they aren't placed yet. */
  tribeId: number | null | undefined;
  /** The tribe that `tribeId` belongs to. */
  tribe: Tribe | undefined;
  onClick: () => void;
}

function CastawayTile({ name, tribeId, tribe, onClick }: CastawayTileProps) {
  return (
    <TileButton
      label={name}
      colors={getTileColors(tribeId, tribe)}
      detail={
        <>
          {tribe?.name}
          {tribeId === null && 'None'}
          {tribeId === undefined && <span className="castaway-tile-unplaced-label">Unplaced</span>}
        </>
      }
      className="castaway-tile"
      onClick={onClick}
    />
  );
}

function getTileColors(tribeId: number | null | undefined, tribe: Tribe | undefined): TileColors {
  if (tribe) return { background: tribe.color, border: tribe.color, text: getTextColor(tribe.color) };
  return tribeId === null ? NO_TRIBE_COLORS : UNPLACED_COLORS;
}

function getTribeStyle(color: string) {
  return { backgroundColor: color, borderColor: color, color: getTextColor(color) };
}
