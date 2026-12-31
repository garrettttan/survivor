import { beforeEach, describe, expect, test } from 'vitest';
import type { GameEventPayload } from 'shared/game-event';
import { GameState } from '../game-state.js';
import { TribalCouncil } from './tribal-council.js';

type TribalCouncilPayload = Extract<GameEventPayload, { eventType: 'tribalCouncil' }>;
type AdvantagePayload = TribalCouncilPayload['advantageEvents'][number];
type VotedPayload = Exclude<TribalCouncilPayload, { result: 'rocks' }>;

const SAVU = 1;
const TOKA = 2;
const UNKNOWN_TRIBE = 999;

const ALEXIS = 101;
const BRADY = 102;
const CARTER = 103;
const LEWIS = 104;

const IDOL = '00000000-0000-4000-8000-000000000001';
const KNOWLEDGE_IS_POWER = '00000000-0000-4000-8000-000000000002';

const defaults = { eventType: 'tribalCouncil', tribeId: SAVU, eliminatedId: ALEXIS, joinsJury: false } as const;

let state: GameState;

/** Alexis goes home 2–1 unless `overrides` says otherwise. */
function voted(overrides: Partial<VotedPayload> = {}) {
    const votes = [
        { voterId: ALEXIS, targetId: BRADY },
        { voterId: BRADY, targetId: ALEXIS },
        { voterId: CARTER, targetId: ALEXIS },
    ];
    return new TribalCouncil({ ...defaults, advantageEvents: [], safe: [], result: 'voted', votes, ...overrides });
}

function played(castawayId: number, advantageId: string, targetId: number | null = null): AdvantagePayload {
    return { eventType: 'advantage', action: 'played', castawayId, advantageId, targetId, result: 'neutral' };
}

function stole(castawayId: number, advantageId: string, stolenFromId: number): AdvantagePayload {
    return { eventType: 'advantage', action: 'stole', castawayId, advantageId, stolenFromId };
}

/** Expects a single error that contains the ID, without fixing its exact wording. */
function expectOneErrorAbout(id: number, errors: string[]) {
    expect(errors).toEqual([expect.stringContaining(String(id))]);
}

// Lewis is on Toka and everyone else is on Savu
beforeEach(() => {
    state = new GameState([ALEXIS, BRADY, CARTER, LEWIS], [SAVU, TOKA]);
    state.moveAllToTribe([ALEXIS, BRADY, CARTER], SAVU);
    state.moveToTribe(LEWIS, TOKA);
});

describe('a vote', () => {
    test.each(['voted', 'consensus'] as const)('groups the votes by target, most votes first, and eliminates one castaway when %s', result => {
        const event = voted({ result });
        expect(event.validate(state)).toEqual([]);
        expect(event.apply(state)).toEqual([
            { outcomeType: 'votedCorrectly', castawayIds: [BRADY, CARTER], targetId: ALEXIS },
            { outcomeType: 'receivedVote', castawayIds: [ALEXIS], voterIds: [BRADY, CARTER] },
            { outcomeType: 'votedIncorrectly', castawayIds: [ALEXIS], targetId: BRADY },
            { outcomeType: 'receivedVote', castawayIds: [BRADY], voterIds: [ALEXIS] },
            { outcomeType: 'votedOut', castawayIds: [ALEXIS] },
        ]);
        expect(state.activeIds()).toEqual([BRADY, CARTER, LEWIS]);
    });

    test('nullifies votes for someone who was safe', () => {
        const event = voted({ safe: [{ castawayId: BRADY, reason: 'immunity' }] });
        expect(event.validate(state)).toEqual([]);
        const outcomes = event.apply(state);
        expect(outcomes).toContainEqual({ outcomeType: 'votedIncorrectly', castawayIds: [ALEXIS], targetId: BRADY });
        expect(outcomes).toContainEqual({ outcomeType: 'receivedNullifiedVote', castawayIds: [BRADY], voterIds: [ALEXIS] });
    });

    test('allows someone at Tribal to have no vote', () => {
        expect(voted({ votes: [{ voterId: BRADY, targetId: ALEXIS }] }).validate(state)).toEqual([]);
    });

    test('rejects a vote by or for someone who was not there', () => {
        expectOneErrorAbout(LEWIS, voted({ votes: [{ voterId: LEWIS, targetId: ALEXIS }] }).validate(state));
        expectOneErrorAbout(LEWIS, voted({ votes: [{ voterId: ALEXIS, targetId: LEWIS }] }).validate(state));
    });

    test('rejects a second vote', () => {
        const vote = { voterId: BRADY, targetId: ALEXIS };
        expectOneErrorAbout(BRADY, voted({ votes: [vote, vote] }).validate(state));
    });

    test('rejects a vote for themselves', () => {
        expectOneErrorAbout(BRADY, voted({ votes: [{ voterId: BRADY, targetId: BRADY }] }).validate(state));
    });
});

test('rocks eliminates one castaway without scoring any votes', () => {
    const event = new TribalCouncil({ ...defaults, advantageEvents: [], safe: [], result: 'rocks' });
    expect(event.validate(state)).toEqual([]);
    expect(event.apply(state)).toEqual([{ outcomeType: 'wentHomeOnRocks', castawayIds: [ALEXIS] }]);
    expect(state.isActive(ALEXIS)).toBe(false);
});

test('gives an outcome for joining the jury', () => {
    expect(voted({ joinsJury: true }).apply(state)).toContainEqual({ outcomeType: 'joinedJury', castawayIds: [ALEXIS] });
});

describe('advantages', () => {
    beforeEach(() => {
        state.addAdvantage(IDOL, 'Idol', ALEXIS);
        state.addAdvantage(KNOWLEDGE_IS_POWER, 'Knowledge Is Power', BRADY);
    });

    test('can be stolen and then played, with their outcomes before the votes', () => {
        const event = voted({
            advantageEvents: [played(BRADY, KNOWLEDGE_IS_POWER, ALEXIS), stole(BRADY, IDOL, ALEXIS), played(BRADY, IDOL)],
            safe: [{ castawayId: BRADY, reason: 'idol' }],
        });
        expect(event.validate(state)).toEqual([]);
        // Validating only tries them out
        expect(state.holderOf(IDOL)).toBe(ALEXIS);

        expect(event.apply(state).map(o => o.outcomeType)).toEqual([
            'neutralAdvantage', 'stoleAdvantage', 'advantageStolen', 'neutralAdvantage',
            'votedCorrectly', 'receivedVote', 'votedIncorrectly', 'receivedNullifiedVote', 'votedOut',
        ]);
        expect(state.holderOf(IDOL)).toBeNull();
    });

    test('rejects playing the same one twice', () => {
        const event = voted({ advantageEvents: [played(ALEXIS, IDOL), played(ALEXIS, IDOL)] });
        expectOneErrorAbout(ALEXIS, event.validate(state));
    });

    test('rejects playing one on someone who was not there', () => {
        expectOneErrorAbout(LEWIS, voted({ advantageEvents: [played(ALEXIS, IDOL, LEWIS)] }).validate(state));
    });

    test('can make someone else safe with an idol', () => {
        const safe: VotedPayload['safe'] = [{ castawayId: CARTER, reason: 'idol' }];
        expect(voted({ advantageEvents: [played(ALEXIS, IDOL, CARTER)], safe }).validate(state)).toEqual([]);
        // Played on themselves instead
        expectOneErrorAbout(CARTER, voted({ advantageEvents: [played(ALEXIS, IDOL)], safe }).validate(state));
    });
});

describe('who was there', () => {
    test('rejects a tribe from another season', () => {
        expectOneErrorAbout(UNKNOWN_TRIBE, voted({ tribeId: UNKNOWN_TRIBE }).validate(state));
    });

    test('rejects eliminating someone from another tribe', () => {
        expectOneErrorAbout(LEWIS, voted({ eliminatedId: LEWIS }).validate(state));
    });

    test('rejects eliminating someone who is already out', () => {
        state.eliminate(ALEXIS);
        expectOneErrorAbout(ALEXIS, voted({ votes: [] }).validate(state));
    });

    test('rejects someone safe who was not there', () => {
        expectOneErrorAbout(LEWIS, voted({ safe: [{ castawayId: LEWIS, reason: 'immunity' }] }).validate(state));
    });

    test('rejects listing someone as safe twice', () => {
        const safe: VotedPayload['safe'] = [
            { castawayId: BRADY, reason: 'immunity' },
            { castawayId: BRADY, reason: 'immunity' },
        ];
        expectOneErrorAbout(BRADY, voted({ safe }).validate(state));
    });

    test('rejects eliminating someone who was safe', () => {
        expectOneErrorAbout(ALEXIS, voted({ safe: [{ castawayId: ALEXIS, reason: 'immunity' }] }).validate(state));
    });
});
