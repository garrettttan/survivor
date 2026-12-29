import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import type { GameStateResponse } from 'shared/game-state';
import type { Tribe } from 'shared/tribe';
import { saveEvent } from '../../api/admin-event';
import { fetchGameState } from '../../api/game-state';
import { validateEvent } from '../../api/validate-event';
import { getShortNames } from '../../castaway-short-names';
import { getTextColor } from '../../components/tribe-badge/TribeBadge';
import { Button, Icon, TileButton, type TileColors } from '../../components/ui';
import { getAdminEpisodeHref } from '../../routes';
import './TribeChangePage.css';

const TRIBE_CHANGE_TYPES = ['Starting tribes', 'Swap', 'Move', 'Merge'];

const TYPE_COLORS: TileColors = {
  background: 'var(--color-action-strong)',
  border: 'var(--color-border-on-bg)',
  text: 'var(--color-text-on-bg)',
};

const SELECTED_TYPE_COLORS: TileColors = {
  background: 'var(--color-surface)',
  border: 'var(--color-surface)',
  text: 'var(--color-text)',
};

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
}

export function TribeChangePage({ episodeId }: TribeChangePageProps) {
  const navigate = useNavigate();
  const [gameState, setGameState] = useState<GameStateResponse>();

  useEffect(() => {
    // Navigating without a reload keeps the old scroll position, which would open this page partway down
    window.scrollTo(0, 0);
    fetchGameState(episodeId).then(setGameState);
  }, [episodeId]);

  return (
    <main className="page">
      <header className="tribe-change-header">
        <Button
          variant="secondary-ground"
          icon="arrow-left"
          aria-label="Back to episode"
          onClick={() => navigate(getAdminEpisodeHref(episodeId))}
        />
        <h1 className="tribe-change-title">Tribe change</h1>
      </header>
      <TypePicker />
      {gameState && <StartingTribesForm episodeId={episodeId} gameState={gameState} />}
    </main>
  );
}

interface StartingTribesFormProps {
  episodeId: number;
  gameState: GameStateResponse;
}

function StartingTribesForm({ episodeId, gameState: { tribes, castaways } }: StartingTribesFormProps) {
  const [placements, setPlacements] = useState<Placements>(new Map());
  // The tribe that tapping a castaway puts them on. Starts on "No tribe" if the season has no tribes yet.
  const [selectedTribeId, setSelectedTribeId] = useState<number | null>(tribes[0]?.id ?? null);
  const [errors, setErrors] = useState<string[]>([]);
  const unplacedCount = castaways.length - placements.size;

  useEffect(() => {
    // The picker already shows how many are left, so the server's error for each unplaced castaway would only repeat it
    if (unplacedCount > 0) return;

    // Responses can arrive out of order, so only the latest placements' errors are kept
    let outdated = false;
    validateEvent(episodeId, {
      // Always first for now, because the add event sheet doesn't pass on the chosen position yet
      position: 0,
      event: {
        eventType: 'tribeChange',
        tribeChangeType: 'start',
        placements: Array.from(placements, ([castawayId, tribeId]) => ({ castawayId, tribeId })),
      },
    }).then(response => {
      if (!outdated) setErrors(response.errors);
    });
    return () => {
      outdated = true;
    };
  }, [episodeId, placements, unplacedCount]);

  const shortNames = getShortNames(castaways);

  const togglePlacement = (castawayId: number) => {
    const newPlacements = new Map(placements);
    if (placements.get(castawayId) === selectedTribeId) {
      newPlacements.delete(castawayId);
    } else {
      newPlacements.set(castawayId, selectedTribeId);
    }
    setPlacements(newPlacements);
    setErrors([]);   // they were about the old placements
  };

  const save = () => {
    // Checked here because the server would return a separate error for each unplaced castaway
    if (unplacedCount > 0) {
      setErrors(['All castaways must be placed']);
      return;
    }
    saveEvent().then(setErrors);
  };

  return (
    <>
      <section aria-label="Placements" className="page-section">
        <TribePicker
          tribes={tribes}
          placements={placements}
          unplacedCount={unplacedCount}
          selectedTribeId={selectedTribeId}
          onSelect={setSelectedTribeId}
        />
        <div className="placement-grid">
          {castaways.map(({ id }) => {
            const tribeId = placements.get(id);
            return (
              <CastawayTile
                key={id}
                name={shortNames.get(id)!}
                tribeId={tribeId}
                tribe={tribes.find(tribe => tribe.id === tribeId)}
                onClick={() => togglePlacement(id)}
              />
            );
          })}
        </div>
      </section>
      {errors.length > 0 && <SaveErrors errors={errors} />}
      <Button variant="primary-ground" label="Save" onClick={save} />
    </>
  );
}

function TypePicker() {
  return (
    <div role="radiogroup" aria-label="Tribe change type" className="tribe-change-types">
      {TRIBE_CHANGE_TYPES.map(type => {
        // The other types do nothing until their forms are built
        const selected = type === 'Starting tribes';
        return (
          <TileButton
            key={type}
            label={type}
            colors={selected ? SELECTED_TYPE_COLORS : TYPE_COLORS}
            detail={selected && <Icon name="check" className="tribe-change-type-check" />}
            role="radio"
            aria-checked={selected}
            className="tribe-change-type"
          />
        );
      })}
    </div>
  );
}

function SaveErrors({ errors }: { errors: string[] }) {
  return (
    <div role="alert" className="save-errors">
      <h2 className="save-errors-title">Can't save yet</h2>
      <ul className="save-errors-list">
        {errors.map(error => <li key={error}>{error}</li>)}
      </ul>
    </div>
  );
}

interface TribePickerProps {
  tribes: Tribe[];
  placements: Placements;
  unplacedCount: number;
  /** Null when "No tribe" is selected. */
  selectedTribeId: number | null;
  onSelect: (tribeId: number | null) => void;
}

function TribePicker({ tribes, placements, unplacedCount, selectedTribeId, onSelect }: TribePickerProps) {
  const placedTribeIds = [...placements.values()];
  const countPlaced = (tribeId: number | null) => placedTribeIds.filter(id => id === tribeId).length;

  return (
    <div className="tribe-picker">
      <div className="tribe-picker-header">
        Tribe
        <span className={`tribe-picker-status ${unplacedCount > 0 ? 'tribe-picker-status-unplaced' : ''}`}>
          {unplacedCount > 0 ? `${unplacedCount} left to place` : 'All placed'}
        </span>
      </div>
      <div className="tribe-picker-options">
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
