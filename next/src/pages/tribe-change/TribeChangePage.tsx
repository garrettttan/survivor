import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import type { NewEventRequest } from 'shared/admin-event';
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
  const navigate = useNavigate();
  const [placements, setPlacements] = useState<Placements>(new Map());
  // The tribe that tapping a castaway puts them on. Starts on "No tribe" if the season has no tribes yet.
  const [selectedTribeId, setSelectedTribeId] = useState<number | null>(tribes[0]?.id ?? null);
  // Both are the server's errors for the current placements
  const [serverValidationErrors, setServerValidationErrors] = useState<string[]>([]);
  const [saveErrors, setSaveErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const unplacedCount = castaways.length - placements.size;
  const validationErrors = unplacedCount > 0 ? ['All castaways must be placed'] : serverValidationErrors;

  useEffect(() => {
    // The server would return a separate error for each unplaced castaway, so the page shows its own single error instead
    if (unplacedCount > 0) return;

    // Responses can arrive out of order, so only the latest placements' errors are kept
    let outdated = false;
    validateEvent(episodeId, toNewEvent(placements)).then(response => {
      if (!outdated) setServerValidationErrors(response.errors);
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
    // They were about the old placements
    setServerValidationErrors([]);
    setSaveErrors([]);
  };

  const save = async () => {
    setSaving(true);
    try {
      const errors = await saveEvent(episodeId, toNewEvent(placements));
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
      <section aria-label="Placements" className="page-section">
        <TribePicker
          tribes={tribes}
          placements={placements}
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
      {validationErrors.length > 0
        ? <ErrorBanner title="Can't save yet" errors={validationErrors} />
        : saveErrors.length > 0 && <ErrorBanner title="Saving failed" errors={saveErrors} />}
      <Button
        variant="primary-ground"
        label="Save"
        // A second tap while saving would add the event twice
        disabled={saving || validationErrors.length > 0}
        onClick={save}
      />
    </>
  );
}

function toNewEvent(placements: Placements): NewEventRequest {
  return {
    // Always first for now, because the add event sheet doesn't pass on the chosen position yet
    position: 0,
    event: {
      eventType: 'tribeChange',
      tribeChangeType: 'start',
      placements: Array.from(placements, ([castawayId, tribeId]) => ({ castawayId, tribeId })),
    },
  };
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

function ErrorBanner({ title, errors }: { title: string; errors: string[] }) {
  return (
    <div role="alert" className="error-banner">
      <h2 className="error-banner-title">{title}</h2>
      <ul className="error-banner-list">
        {errors.map(error => <li key={error}>{error}</li>)}
      </ul>
    </div>
  );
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
    <div className="tribe-picker">
      <div className="tribe-picker-header">Tribe</div>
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
