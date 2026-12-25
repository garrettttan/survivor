import type { ScoredOutcomeType } from './outcome-types.js';

export interface Outcome {
    castawayId: number;
    outcomeType: ScoredOutcomeType;
}
