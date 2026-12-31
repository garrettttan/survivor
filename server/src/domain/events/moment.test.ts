import { beforeEach, describe, expect, test } from 'vitest';
import { GameState } from '../game-state.js';
import { Moment } from './moment.js';

const ALEXIS = 101;
const BRADY = 102;
const UNKNOWN_CASTAWAY = 888;

let state: GameState;

function cried(castawayId: number) {
    return new Moment({ eventType: 'moment', momentType: 'cried', castawayId });
}

function iconic(castawayId: number) {
    return new Moment({ eventType: 'moment', momentType: 'iconic', castawayId, details: 'Tree mail rap' });
}

/** Expects a single error that names the ID, without fixing its exact wording. */
function expectOneErrorAbout(id: number, errors: string[]) {
    expect(errors).toEqual([expect.stringContaining(String(id))]);
}

beforeEach(() => {
    state = new GameState([ALEXIS, BRADY], []);
});

// Rules that don't depend on the type of moment
describe.each([
    ['cried', cried],
    ['iconic', iconic],
])('%s', (_, createMoment) => {
    test('accepts someone in the game', () => {
        expect(createMoment(ALEXIS).validate(state)).toEqual([]);
    });

    test('rejects someone who is out of the game', () => {
        state.eliminate(ALEXIS);
        expectOneErrorAbout(ALEXIS, createMoment(ALEXIS).validate(state));
    });

    test('rejects a castaway from another season', () => {
        expectOneErrorAbout(UNKNOWN_CASTAWAY, createMoment(UNKNOWN_CASTAWAY).validate(state));
    });
});

describe('cried', () => {
    test('rejects someone who already cried', () => {
        cried(ALEXIS).apply(state);
        expectOneErrorAbout(ALEXIS, cried(ALEXIS).validate(state));
    });

    test('accepts someone else crying', () => {
        cried(ALEXIS).apply(state);
        expect(cried(BRADY).validate(state)).toEqual([]);
    });

    test('validating leaves the state alone', () => {
        cried(ALEXIS).validate(state);
        expect(state.hasCried(ALEXIS)).toBe(false);
    });

    test('gives a criedOnCamera outcome', () => {
        expect(cried(ALEXIS).apply(state)).toEqual([{ outcomeType: 'criedOnCamera', castawayIds: [ALEXIS] }]);
    });
});

describe('iconic', () => {
    test('accepts more than one for the same castaway', () => {
        iconic(ALEXIS).apply(state);
        expect(iconic(ALEXIS).validate(state)).toEqual([]);
    });

    test('accepts someone who already cried', () => {
        cried(ALEXIS).apply(state);
        expect(iconic(ALEXIS).validate(state)).toEqual([]);
    });

    test("doesn't count as crying", () => {
        iconic(ALEXIS).apply(state);
        expect(state.hasCried(ALEXIS)).toBe(false);
    });

    test('gives a hadIconicMoment outcome', () => {
        expect(iconic(ALEXIS).apply(state)).toEqual([
            { outcomeType: 'hadIconicMoment', castawayIds: [ALEXIS], details: 'Tree mail rap' },
        ]);
    });
});
