import { describe, expect, test } from 'vitest';
import type { Outcome } from './outcome.js';
import { ScoringRules } from './scoring-rules.js';

const ALEXIS = 101;
const BRADY = 102;
const CARMEN = 103;

const scoringRules = new ScoringRules([
    { outcomeType: 'madeMerge', points: 2 },
    { outcomeType: 'criedOnCamera', points: -0.5 },
    { outcomeType: 'receivedVote', points: -1 },
]);

const merge: Outcome = { outcomeType: 'madeMerge', tribeId: 1, castawayIds: [ALEXIS, BRADY, CARMEN] };
const alexisCried: Outcome = { outcomeType: 'criedOnCamera', castawayIds: [ALEXIS] };
const alexisIconic: Outcome = { outcomeType: 'hadIconicMoment', details: 'Fell in', castawayIds: [ALEXIS] };

describe('pointsFor', () => {
    test("is undefined for an outcome the season doesn't score", () => {
        expect(scoringRules.pointsFor('madeMerge')).toBe(2);
        expect(scoringRules.pointsFor('hadIconicMoment')).toBeUndefined();
    });
});

describe('totalPoints', () => {
    test('adds up only the given castaways', () => {
        expect(scoringRules.totalPoints([merge, alexisCried], [ALEXIS, BRADY])).toBe(3.5);
        expect(scoringRules.totalPoints([merge, alexisCried], [CARMEN])).toBe(2);
    });

    test('counts received votes once per voter', () => {
        const received: Outcome = { outcomeType: 'receivedVote', castawayIds: [ALEXIS], voterIds: [BRADY, CARMEN] };
        expect(scoringRules.totalPoints([received], [ALEXIS])).toBe(-2);
    });

    test('counts unscored outcomes as nothing', () => {
        expect(scoringRules.totalPoints([alexisIconic], [ALEXIS])).toBe(0);
    });
});
