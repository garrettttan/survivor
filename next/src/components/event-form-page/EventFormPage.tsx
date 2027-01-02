import { useEffect, useState, type ReactNode } from 'react';
import type { GameStateResponse } from 'shared/game-state';
import { fetchGameState } from '../../api/game-state';
import { EventFormHeader } from '../event-form-header/EventFormHeader';
import { EventTypePicker } from '../event-type-picker/EventTypePicker';

export interface EventFormPageProps {
  episodeId: number;
  /** Where the event goes among the episode's events: 0 is first. */
  position: number;
  /** The event type, such as "Tribe change". */
  title: string;
  /** Names the type picker for screen readers, e.g. "Moment type". */
  typePickerLabel: string;
  types: string[];
  /** One of `types`. */
  selectedType: string;
  /** The types that can't be picked. The game state is undefined until it loads. */
  getDisabledTypes?: (gameState: GameStateResponse | undefined) => string[];
  /** Left out while only one type has a form. */
  onSelectType?: (type: string) => void;
  /** Renders the selected type's form, once the game state just before `position` has loaded. */
  children: (gameState: GameStateResponse) => ReactNode;
}

// The page around every form for adding an event to an episode
export function EventFormPage({
  episodeId, position, title, typePickerLabel, types, selectedType, getDisabledTypes, onSelectType,
  children,
}: EventFormPageProps) {
  const [gameState, setGameState] = useState<GameStateResponse>();

  useEffect(() => {
    // Navigating without a reload keeps the old scroll position, which would open this page partway down
    window.scrollTo(0, 0);
    fetchGameState(episodeId, position).then(setGameState);
  }, [episodeId, position]);

  return (
    <main className="page">
      <EventFormHeader episodeId={episodeId} title={title} />
      <EventTypePicker
        aria-label={typePickerLabel}
        types={types}
        selectedType={selectedType}
        disabledTypes={getDisabledTypes?.(gameState)}
        onSelect={onSelectType}
      />
      {gameState && children(gameState)}
    </main>
  );
}
