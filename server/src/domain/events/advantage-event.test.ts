import { beforeEach, describe, expect, test } from 'vitest';
import { GameState } from '../game-state.js';
import { AdvantageEvent } from './advantage-event.js';

const ALEXIS = 101;
const BRADY = 102;
const CARTER = 103;
const UNKNOWN_CASTAWAY = 888;

const IDOL = '11111111-1111-4111-8111-111111111111';
const EXTRA_VOTE = '22222222-2222-4222-8222-222222222222';

let state: GameState;

function found(castawayId: number, id = IDOL, name = 'Idol') {
    return new AdvantageEvent({
        eventType: 'advantage', action: 'found', castawayId, advantage: { id, name, kind: 'idol' },
    });
}

function gave(castawayId: number, recipientId: number) {
    return new AdvantageEvent({ eventType: 'advantage', action: 'gave', castawayId, advantageId: IDOL, recipientId });
}

function stole(castawayId: number, stolenFromId: number) {
    return new AdvantageEvent({ eventType: 'advantage', action: 'stole', castawayId, advantageId: IDOL, stolenFromId });
}

function played(
    castawayId: number,
    targetId: number | null = null,
    result: 'successful' | 'neutral' | 'wasted' = 'successful',
) {
    return new AdvantageEvent({ eventType: 'advantage', action: 'played', castawayId, advantageId: IDOL, targetId, result });
}

function expired(castawayId: number) {
    return new AdvantageEvent({ eventType: 'advantage', action: 'expired', castawayId, advantageId: IDOL });
}

/** Expects a single error that names the ID, without fixing its exact wording. */
function expectOneErrorAbout(id: number | string, errors: string[]) {
    expect(errors).toEqual([expect.stringContaining(String(id))]);
}

beforeEach(() => {
    state = new GameState([ALEXIS, BRADY, CARTER], []);
});

describe('found', () => {
    test('gives it to the finder', () => {
        expect(found(ALEXIS).validate(state)).toEqual([]);
        expect(found(ALEXIS).apply(state)).toEqual([
            { outcomeType: 'foundAdvantage', castawayIds: [ALEXIS], advantageName: 'Idol' },
        ]);
        expect(state.holderOf(IDOL)).toBe(ALEXIS);
    });

    test('rejects someone who is out of the game', () => {
        state.eliminate(ALEXIS);
        expectOneErrorAbout(ALEXIS, found(ALEXIS).validate(state));
    });

    test('rejects one that someone holds', () => {
        found(ALEXIS).apply(state);
        expectOneErrorAbout(ALEXIS, found(BRADY).validate(state));
    });

    test('accepts one that was already used up', () => {
        found(ALEXIS).apply(state);
        expired(ALEXIS).apply(state);
        expect(found(BRADY).validate(state)).toEqual([]);
    });

    test("rejects another advantage's name, ignoring case", () => {
        found(ALEXIS).apply(state);
        expectOneErrorAbout('idol', found(BRADY, EXTRA_VOTE, 'idol').validate(state));
    });
});

// Everything but finding needs someone to hold it. Alexis does here.
describe('once Alexis has found it', () => {
    beforeEach(() => {
        found(ALEXIS).apply(state);
    });

    test.each([
        ['gave', () => gave(ALEXIS, BRADY)],
        ['stole', () => stole(BRADY, ALEXIS)],
        ['played', () => played(ALEXIS, BRADY)],
        ['expired', () => expired(ALEXIS)],
    ])('%s is valid, and validating leaves the state alone', (_, createEvent) => {
        expect(createEvent().validate(state)).toEqual([]);
        expect(state.holderOf(IDOL)).toBe(ALEXIS);
    });

    test.each([
        ['gave', () => gave(BRADY, CARTER)],
        ['stole', () => stole(CARTER, BRADY)],
        ['played', () => played(BRADY)],
        ['expired', () => expired(BRADY)],
    ])("%s rejects someone who doesn't hold it", (_, createEvent) => {
        expectOneErrorAbout(BRADY, createEvent().validate(state));
    });

    test.each([
        ['gave', (id: number) => gave(ALEXIS, id)],
        ['stole', (id: number) => stole(id, ALEXIS)],
        ['played', (id: number) => played(ALEXIS, id)],
    ])('%s rejects a second castaway who is not in the game, or is the same one', (_, createEvent) => {
        expectOneErrorAbout(UNKNOWN_CASTAWAY, createEvent(UNKNOWN_CASTAWAY).validate(state));
        expectOneErrorAbout(ALEXIS, createEvent(ALEXIS).validate(state));
    });

    test('giving moves it to the recipient', () => {
        expect(gave(ALEXIS, BRADY).apply(state)).toEqual([
            { outcomeType: 'gaveAdvantage', castawayIds: [ALEXIS], advantageName: 'Idol', otherCastawayId: BRADY },
            { outcomeType: 'receivedAdvantage', castawayIds: [BRADY], advantageName: 'Idol', otherCastawayId: ALEXIS },
        ]);
        expect(state.holderOf(IDOL)).toBe(BRADY);
    });

    test('stealing moves it to the thief', () => {
        expect(stole(BRADY, ALEXIS).apply(state)).toEqual([
            { outcomeType: 'stoleAdvantage', castawayIds: [BRADY], advantageName: 'Idol', otherCastawayId: ALEXIS },
            { outcomeType: 'advantageStolen', castawayIds: [ALEXIS], advantageName: 'Idol', otherCastawayId: BRADY },
        ]);
        expect(state.holderOf(IDOL)).toBe(BRADY);
    });

    test.each([
        ['successful', 'playedAdvantageSuccessfully'],
        ['neutral', 'playedAdvantage'],
        ['wasted', 'wastedAdvantage'],
    ] as const)('a %s play uses it up', (result, outcomeType) => {
        expect(played(ALEXIS, null, result).apply(state)).toEqual([
            { outcomeType, castawayIds: [ALEXIS], advantageName: 'Idol', otherCastawayId: null },
        ]);
        expect(state.holderOf(IDOL)).toBeNull();
    });

    test('playing it on someone else gives only the holder an outcome', () => {
        expect(played(ALEXIS, BRADY).apply(state)).toEqual([{
            outcomeType: 'playedAdvantageSuccessfully',
            castawayIds: [ALEXIS],
            advantageName: 'Idol',
            otherCastawayId: BRADY,
        }]);
    });

    test('expiring uses it up', () => {
        expect(expired(ALEXIS).apply(state)).toEqual([
            { outcomeType: 'advantageExpired', castawayIds: [ALEXIS], advantageName: 'Idol' },
        ]);
        expect(state.holderOf(IDOL)).toBeNull();
    });
});
