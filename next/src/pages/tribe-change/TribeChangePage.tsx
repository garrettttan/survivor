import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { saveEvent } from '../../api/admin-event';
import { getTextColor } from '../../components/tribe-badge/TribeBadge';
import { Button, Icon } from '../../components/ui';
import { getAdminEpisodeHref } from '../../routes';
import './TribeChangePage.css';

const TRIBE_CHANGE_TYPES = ['Starting tribes', 'Swap', 'Move', 'Merge'];

interface Tribe {
  id: number;
  name: string;
  /** "#rrggbb" */
  color: string;
}

/** Tribe IDs by castaway ID. Null is "No tribe", and castaways who aren't placed yet are left out. */
type Placements = ReadonlyMap<number, number | null>;

export interface TribeChangePageProps {
  episodeId: number;
}

export function TribeChangePage({ episodeId }: TribeChangePageProps) {
  const navigate = useNavigate();
  const [placements, setPlacements] = useState<Placements>(new Map());
  // The tribe that tapping a castaway puts them on
  const [selectedTribeId, setSelectedTribeId] = useState<number | null>(MOCK_TRIBES[0].id);
  // From the server's response to the last save
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    // Navigating without a reload keeps the old scroll position, which would open this page partway down
    window.scrollTo(0, 0);
  }, []);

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
      <section aria-label="Placements" className="page-section">
        <TribePicker
          placements={placements}
          unplacedCount={MOCK_CASTAWAYS.length - placements.size}
          selectedTribeId={selectedTribeId}
          onSelect={setSelectedTribeId}
        />
        <div className="placement-grid">
          {MOCK_CASTAWAYS.map(({ id, name }) => (
            <CastawayTile
              key={id}
              name={name}
              tribeId={placements.get(id)}
              onClick={() => togglePlacement(id)}
            />
          ))}
        </div>
      </section>
      {errors.length > 0 && <SaveErrors errors={errors} />}
      <Button variant="primary-ground" label="Save" onClick={() => saveEvent().then(setErrors)} />
    </main>
  );
}

function TypePicker() {
  return (
    <div role="radiogroup" aria-label="Tribe change type" className="tribe-change-types">
      {TRIBE_CHANGE_TYPES.map(type => {
        // The other types do nothing until their forms are built
        const selected = type === 'Starting tribes';
        return (
          <button key={type} type="button" role="radio" aria-checked={selected} className="tribe-change-type">
            {type}
            {selected && <Icon name="check" />}
          </button>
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
  placements: Placements;
  unplacedCount: number;
  /** Null when "No tribe" is selected. */
  selectedTribeId: number | null;
  onSelect: (tribeId: number | null) => void;
}

function TribePicker({ placements, unplacedCount, selectedTribeId, onSelect }: TribePickerProps) {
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
        {MOCK_TRIBES.map(({ id, name, color }) => {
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
          <Icon name="circle-minus" />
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
  onClick: () => void;
}

function CastawayTile({ name, tribeId, onClick }: CastawayTileProps) {
  const tribe = MOCK_TRIBES.find(({ id }) => id === tribeId);

  let stateClass = '';
  if (tribeId === null) stateClass = 'castaway-tile-no-tribe';
  if (tribeId === undefined) stateClass = 'castaway-tile-unplaced';

  return (
    <button
      type="button"
      className={`castaway-tile ${stateClass}`}
      style={tribe && getTribeStyle(tribe.color)}
      onClick={onClick}
    >
      <span className="castaway-tile-name">{name}</span>
      <span className="castaway-tile-tribe">
        {tribe?.name}
        {tribeId === null && <><Icon name="circle-minus" /> None</>}
        {tribeId === undefined && 'Unplaced'}
      </span>
    </button>
  );
}

function getTribeStyle(color: string) {
  return { backgroundColor: color, borderColor: color, color: getTextColor(color) };
}

// Mocked until there's an endpoint for a season's tribes and castaways
const MOCK_TRIBES: Tribe[] = [
  { id: 1, name: 'Savu', color: '#1f7a5a' },
  { id: 2, name: 'Toka', color: '#c9931a' },
];

const MOCK_CASTAWAYS = [
  'Kai Moreno', 'Priya Das', 'Lewis Tan', 'Sam Reyes', 'Rosa Lind', 'Jun Ito', 'Theo Park', 'Mara Bell', 'Ollie Grant',
  'Ben Ortiz', 'Tessa Kim', 'Nina Patel', 'Cole Vance', 'Maya Lin', 'Eli Brooks', 'Zoe Hart', 'Owen Shaw', 'Iris Chen',
  'Jude Fox', 'Ada Cruz', 'Noah Reid',
].map((name, i) => ({ id: i + 1, name }));
