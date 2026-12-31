import type { ScoredOutcomeType } from './outcome-types.js';
import type { Outcome, OutcomeType } from './outcome.js';

/** One season's points for each outcome. */
export class ScoringRules {
    // Keyed by both types because some outcomes, such as a tribe swap, can't be scored
    private readonly pointsByType: Map<ScoredOutcomeType | OutcomeType, number>;

    constructor(rules: { outcomeType: ScoredOutcomeType, points: number }[]) {
        this.pointsByType = new Map(rules.map(({ outcomeType, points }) => [outcomeType, points]));
    }

    /** What each castaway scores. Undefined when the outcome isn't scored this season. */
    pointsFor(outcomeType: OutcomeType): number | undefined {
        return this.pointsByType.get(outcomeType);
    }

    /** What these castaways score together. */
    totalPoints(outcomes: Outcome[], castawayIds: number[]): number {
        let total = 0;
        for (const outcome of outcomes) {
            const scorerCount = outcome.castawayIds.filter(id => castawayIds.includes(id)).length;
            const timesScored = 'voterIds' in outcome ? outcome.voterIds.length : 1;
            total += scorerCount * timesScored * (this.pointsFor(outcome.outcomeType) ?? 0);
        }
        return total;
    }
}
