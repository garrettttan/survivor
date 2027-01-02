/** The same thing happening to one or more castaways. */
export type Outcome = { castawayIds: number[] } & (
    // Tribe changes. Null: not on a tribe.
    | { outcomeType: 'startedOnTribe' | 'swappedToTribe'; tribeId: number | null }
    | { outcomeType: 'movedToTribe' | 'madeMerge'; tribeId: number }
    // Challenges
    | { outcomeType: 'wonIndividualImmunity' | 'wonIndividualReward' | 'broughtOnReward' | 'satOut' }
    | {
        outcomeType: 'wonTeamImmunity' | 'wonTeamImmunitySecond' | 'wonTeamReward' | 'wonTeamRewardSecond';
        tribeId: number | null;   // null: a team that isn't a tribe
    }
    // Moments
    | { outcomeType: 'criedOnCamera' }
    | { outcomeType: 'hadIconicMoment'; details: string }
    // Advantages
    | { outcomeType: 'foundAdvantage' | 'advantageExpired'; advantageName: string }
    | {
        outcomeType: 'gaveAdvantage' | 'receivedAdvantage' | 'stoleAdvantage' | 'advantageStolen';
        advantageName: string;
        otherCastawayId: number;
    }
    // Null: played for themselves
    | {
        outcomeType: 'successfulAdvantage' | 'neutralAdvantage' | 'wastedAdvantage';
        advantageName: string;
        otherCastawayId: number | null;
    }
    // Tribal Council
    | { outcomeType: 'votedCorrectly' | 'votedIncorrectly'; targetId: number }
    // Votes from a round that didn't count, such as a tie before a revote. Not scored. Rounds are numbered from 1.
    | { outcomeType: 'castUncountedVotes'; targetId: number; roundNumber: number }
    // Scores once per voter
    | { outcomeType: 'receivedVote' | 'receivedNullifiedVote'; voterIds: number[] }
    | { outcomeType: 'votedOut' | 'wentHomeOnRocks' | 'joinedJury' }
);

export type OutcomeType = Outcome['outcomeType'];
