/** The same thing happening to one or more castaways. */
export type Outcome = { castawayIds: number[] } & (
    // Tribe changes. Null: not on a tribe.
    | { outcomeType: 'startedOnTribe' | 'swappedToTribe'; tribeId: number | null }
    | { outcomeType: 'movedToTribe' | 'madeMerge'; tribeId: number }
    // Moments
    | { outcomeType: 'criedOnCamera' }
    | { outcomeType: 'hadIconicMoment'; details: string }
);

export type OutcomeType = Outcome['outcomeType'];
