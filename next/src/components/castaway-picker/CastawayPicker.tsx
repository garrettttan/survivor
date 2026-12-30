import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import type { CastawayName } from 'shared/castaway';
import { getShortNames } from '../../castaway-short-names';
import { Icon } from '../ui';
import './CastawayPicker.css';

export interface CastawayPickerProps {
  castaways: CastawayName[];
  /** Null when nobody is selected. */
  selectedId: number | null;
  /** Called with null when the selection is cleared, or when its name is edited to search again. */
  onChange: (castawayId: number | null) => void;
}

// A search box for picking one castaway, for use inside a Card. Forms that place the whole cast use a grid of
// tiles instead.
export function CastawayPicker({ castaways, selectedId, onChange }: CastawayPickerProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  // The match that Enter picks. Focus stays in the search box while the arrow keys move this.
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const [resultsHeight, setResultsHeight] = useState(0);
  const listId = useId();

  // CSS can't animate between two content heights in every browser, so the results' height is measured
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setResultsHeight(entry.contentRect.height));
    observer.observe(resultsRef.current!);
    return () => observer.disconnect();
  }, []);

  const shortNames = getShortNames(castaways);
  const matches = castaways.filter(castaway => matchesQuery(castaway, query));
  const text = selectedId === null ? query : shortNames.get(selectedId) ?? '';
  const searching = open && selectedId === null;
  const listShown = searching && matches.length > 0;
  const getOptionId = (castawayId: number) => `${listId}-${castawayId}`;

  const search = (newQuery: string) => {
    setQuery(newQuery);
    setActiveIndex(0);
    setOpen(true);
    if (selectedId !== null) onChange(null);
  };

  const select = (castawayId: number) => {
    setOpen(false);
    onChange(castawayId);
  };

  const moveActive = (index: number) => {
    setActiveIndex(index);
    listRef.current?.children[index].scrollIntoView({ block: 'nearest' });
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    // Enter and the arrows also confirm and choose words in an input method editor, such as for Japanese
    if (event.nativeEvent.isComposing) return;

    if (!listShown) {
      if (event.key === 'ArrowDown') setOpen(true);
      return;
    }
    switch (event.key) {
      case 'ArrowDown':
        moveActive(Math.min(activeIndex + 1, matches.length - 1));
        break;
      case 'ArrowUp':
        moveActive(Math.max(activeIndex - 1, 0));
        break;
      case 'Enter':
        select(matches[activeIndex].id);
        break;
      case 'Escape':
        setOpen(false);
        break;
      default:
        return;
    }
    // The arrows would also move the text cursor, and Enter would submit a form around the picker
    event.preventDefault();
  };

  return (
    <div className="castaway-picker">
      <div className="castaway-picker-field">
        <Icon name="search" className="castaway-picker-search-icon" />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label="Search castaways"
          aria-autocomplete="list"
          aria-expanded={listShown}
          aria-controls={listShown ? listId : undefined}
          aria-activedescendant={listShown ? getOptionId(matches[activeIndex].id) : undefined}
          autoComplete="off"
          placeholder="Search castaways…"
          className="castaway-picker-input"
          value={text}
          onChange={event => search(event.target.value)}
          onFocus={() => setOpen(true)}
          // Reopens the list after Escape, when the box already has focus
          onClick={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={handleKeyDown}
        />
        {text && (
          <button
            type="button"
            aria-label="Clear search"
            className="castaway-picker-clear"
            // Keeps the results open while pressing, because closing them can move this button before the click lands
            onMouseDown={event => event.preventDefault()}
            onClick={() => {
              search('');
              inputRef.current?.focus();
            }}
          >
            <Icon name="close" />
          </button>
        )}
      </div>
      {/* Still rendered when closed, so the results stay visible while the box slides shut */}
      <div
        className={`castaway-picker-results ${searching ? 'castaway-picker-results-open' : ''}`}
        style={{ height: searching ? resultsHeight : 0 }}
      >
        <div ref={resultsRef}>
          {matches.length > 0 ? (
            <ul
              ref={listRef}
              id={listId}
              role="listbox"
              aria-label="Castaways"
              className="castaway-picker-list"
              // Keeps focus in the search box, which would otherwise blur and close the list before the click lands
              onMouseDown={event => event.preventDefault()}
            >
              {matches.map(({ id }, index) => (
                <li
                  key={id}
                  id={getOptionId(id)}
                  role="option"
                  aria-selected={index === activeIndex}
                  className="castaway-picker-option"
                  // Not onMouseEnter, which also fires when the arrow keys scroll the list under a still mouse
                  onMouseMove={() => setActiveIndex(index)}
                  onClick={() => select(id)}
                >
                  <span className="castaway-picker-option-name">{shortNames.get(id)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div role="status" className="castaway-picker-empty">No castaways match "{query.trim()}"</div>
          )}
        </div>
      </div>
    </div>
  );
}

function matchesQuery({ firstName, lastName, nickname }: CastawayName, query: string): boolean {
  const search = query.trim().toLowerCase();
  // First and last are joined so that typing a full name matches too
  return [`${firstName} ${lastName}`, nickname ?? ''].some(name => name.toLowerCase().includes(search));
}
