import { BottomSheet, ExpandableCardRow } from '../ui';
import './ScoringSheet.css';

export interface ScoringSheetRule {
  name: string;
  /** Shown under the rule while it is open. */
  description: string;
  points: number;
}

export interface ScoringSheetCategory {
  name: string;
  rules: ScoringSheetRule[];
}

export interface ScoringSheetProps {
  /** In the order to show them, as are the rules in each. */
  categories: ScoringSheetCategory[];
  onClose: () => void;
}

export function ScoringSheet({ categories, onClose }: ScoringSheetProps) {
  return (
    <BottomSheet aria-label="Scoring" closeLabel="Close scoring sheet" onClose={onClose}>
      <div className="scoring-sheet">
        <h2 className="scoring-sheet-title">Scoring</h2>
        {categories.map(({ name, rules }, i) => (
          <section key={name} aria-labelledby={`scoring-category-${i}`}>
            <h3 id={`scoring-category-${i}`} className="scoring-sheet-heading">{name}</h3>
            {rules.map(rule => (
              <div key={rule.name} className="scoring-sheet-row">
                <ExpandableCardRow title={rule.name} rightText={formatPoints(rule.points)} details={rule.description} />
              </div>
            ))}
          </section>
        ))}
      </div>
    </BottomSheet>
  );
}

function formatPoints(points: number): string {
  return points > 0 ? `+${points}` : String(points);
}
