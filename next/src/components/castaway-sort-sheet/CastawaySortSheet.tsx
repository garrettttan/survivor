import { getDefaultSort, type CastawaySort, type CastawaySortField } from '../../castaway-sort';
import { BottomSheet, Button, Icon } from '../ui';
import './CastawaySortSheet.css';

const FIELDS: { value: CastawaySortField; label: string }[] = [
  { value: 'points', label: 'Points' },
  { value: 'castaway', label: 'Castaway' },
  { value: 'tribe', label: 'Tribe' },
  { value: 'team', label: 'Team' },
];

export interface CastawaySortSheetProps {
  sort: CastawaySort;
  /** Called on every tap, so the table behind the sheet re-sorts while it is open. */
  onChange: (sort: CastawaySort) => void;
  onClose: () => void;
}

export function CastawaySortSheet({ sort, onChange, onClose }: CastawaySortSheetProps) {
  return (
    <BottomSheet aria-label="Sort castaways" closeLabel="Close sort options" onClose={onClose}>
      <div className="castaway-sort-sheet">
        <h2 className="castaway-sort-title">Sort by</h2>
        <section>
          <h3 id="castaway-sort-field-heading" className="castaway-sort-heading">Field</h3>
          <div role="radiogroup" aria-labelledby="castaway-sort-field-heading">
            {FIELDS.map(({ value, label }) => (
              <label key={value} className="castaway-sort-field">
                {/* A real radio, hidden by the CSS, because it comes with arrow-key support */}
                <input
                  type="radio"
                  name="castaway-sort-field"
                  checked={sort.field === value}
                  onChange={() => onChange(getDefaultSort(value))}
                />
                {label}
                {sort.field === value && <Icon name="check" className="castaway-sort-check" />}
              </label>
            ))}
          </div>
        </section>
        <section>
          <h3 id="castaway-sort-order-heading" className="castaway-sort-heading">Order</h3>
          <div role="group" aria-labelledby="castaway-sort-order-heading" className="castaway-sort-orders">
            <Button
              variant={sort.order === 'asc' ? 'primary' : 'secondary'}
              icon="arrow-up"
              aria-label="Ascending"
              aria-pressed={sort.order === 'asc'}
              onClick={() => onChange({ ...sort, order: 'asc' })}
            />
            <Button
              variant={sort.order === 'desc' ? 'primary' : 'secondary'}
              icon="arrow-down"
              aria-label="Descending"
              aria-pressed={sort.order === 'desc'}
              onClick={() => onChange({ ...sort, order: 'desc' })}
            />
          </div>
        </section>
      </div>
    </BottomSheet>
  );
}
