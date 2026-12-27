import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import type { GameStateResponse } from 'shared/game-state';
import type { Tribe } from 'shared/tribe';
import { fetchGameState } from '../../api/game-state';
import { getTextColor } from '../../components/tribe-badge/TribeBadge';
import { Button, Icon } from '../../components/ui';
import { getAdminEpisodeHref } from '../../routes';
import './TribeChangePage.css';

const TRIBE_CHANGE_TYPES = ['Starting tribes', 'Swap', 'Move', 'Merge'];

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
      {gameState && <StartingTribesForm gameState={gameState} />}
    </main>
  );
}

function StartingTribesForm({ gameState: { tribes } }: { gameState: GameStateResponse }) {
  // Starts on "No tribe" if the season has no tribes yet
  const [selectedTribeId, setSelectedTribeId] = useState<number | null>(tribes[0]?.id ?? null);

  return (
    <section aria-label="Placements" className="page-section">
      <TribePicker tribes={tribes} selectedTribeId={selectedTribeId} onSelect={setSelectedTribeId} />
    </section>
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

interface TribePickerProps {
  tribes: Tribe[];
  /** Null when "No tribe" is selected. */
  selectedTribeId: number | null;
  onSelect: (tribeId: number | null) => void;
}

function TribePicker({ tribes, selectedTribeId, onSelect }: TribePickerProps) {
  return (
    <div className="tribe-picker">
      <div className="tribe-picker-header">
        Tribe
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
              {name}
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
          No tribe
        </button>
      </div>
    </div>
  );
}

function getTribeStyle(color: string) {
  return { backgroundColor: color, borderColor: color, color: getTextColor(color) };
}
