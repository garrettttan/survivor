/** The same thing happening to one or more castaways. */
export type Outcome = { castawayIds: number[] } & (
    // Tribe changes. Null: not on a tribe.
    | { outcomeType: 'startedOnTribe' | 'swappedToTribe'; tribeId: number | null }
    | { outcomeType: 'movedToTribe' | 'madeMerge'; tribeId: number }
    // Challenges
    | { outcomeType: 'wonIndividualImmunity' | 'wonIndividualReward' | 'broughtOnReward' | 'satOut' }
    | { outcomeType: 'wonTeamImmunity' | 'wonTeamImmunitySecond' | 'wonTeamReward' | 'wonTeamRewardSecond' }
    // Moments
    | { outcomeType: 'criedOnCamera' }
    | { outcomeType: 'hadIconicMoment'; details: string }
);

export type OutcomeType = Outcome['outcomeType'];
