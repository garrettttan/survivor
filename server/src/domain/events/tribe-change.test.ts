import { beforeEach, describe, expect, test } from 'vitest';
import { GameState } from '../game-state.js';
import { TribeChange } from './tribe-change.js';

const SAVU = 1;
const TOKA = 2;
const TOVUTO = 3;
const UNKNOWN_TRIBE = 999;

const ALEXIS = 101;
const BRADY = 102;
const CARTER = 103;
const LEWIS = 104;
const UNKNOWN_CASTAWAY = 888;

let state: GameState;

/** Tribes are in the order Alexis, Brady, Carter, Lewis. */
function placeAll(...tribeIds: (number | null)[]) {
    return [ALEXIS, BRADY, CARTER, LEWIS].map((castawayId, i) => ({ castawayId, tribeId: tribeIds[i] }));
}

function currentTribes() {
    return [ALEXIS, BRADY, CARTER, LEWIS].map(id => state.tribeOf(id));
}

function placing(tribeChangeType: 'start' | 'swap', placements: { castawayId: number; tribeId: number | null }[]) {
    return new TribeChange({ eventType: 'tribeChange', tribeChangeType, placements });
}

function move(castawayId: number, tribeId: number) {
    return new TribeChange({ eventType: 'tribeChange', tribeChangeType: 'move', castawayId, tribeId });
}

function merge(tribeId: number) {
    return new TribeChange({ eventType: 'tribeChange', tribeChangeType: 'merge', tribeId });
}

/** Expects a single error that names the ID, without fixing its exact wording. */
function expectOneErrorAbout(id: number, errors: string[]) {
    expect(errors).toEqual([expect.stringContaining(String(id))]);
}

beforeEach(() => {
    state = new GameState([ALEXIS, BRADY, CARTER, LEWIS], [SAVU, TOKA, TOVUTO]);
});

// These two have the same fields and rules
describe.each([
    ['start', 'startedOnTribe'],
    ['swap', 'swappedToTribe'],
] as const)('%s', (type, outcomeType) => {
    describe('validate', () => {
        test('accepts a placement for everyone', () => {
            expect(placing(type, placeAll(SAVU, SAVU, TOKA, TOKA)).validate(state)).toEqual([]);
        });

        test('accepts someone without a tribe', () => {
            expect(placing(type, placeAll(SAVU, SAVU, TOKA, null)).validate(state)).toEqual([]);
        });

        test('accepts leaving out someone who is out of the game', () => {
            state.eliminate(LEWIS);
            const placements = placeAll(SAVU, SAVU, TOKA).slice(0, 3);
            expect(placing(type, placements).validate(state)).toEqual([]);
        });

        test('rejects someone who is out of the game', () => {
            state.eliminate(LEWIS);
            expectOneErrorAbout(LEWIS, placing(type, placeAll(SAVU, SAVU, TOKA, TOKA)).validate(state));
        });

        test('rejects a castaway from another season', () => {
            const placements = [...placeAll(SAVU, SAVU, TOKA, TOKA), { castawayId: UNKNOWN_CASTAWAY, tribeId: SAVU }];
            expectOneErrorAbout(UNKNOWN_CASTAWAY, placing(type, placements).validate(state));
        });

        test('rejects a tribe from another season', () => {
            const event = placing(type, placeAll(SAVU, SAVU, TOKA, UNKNOWN_TRIBE));
            expectOneErrorAbout(UNKNOWN_TRIBE, event.validate(state));
        });

        test('rejects leaving out someone still in the game', () => {
            const placements = placeAll(SAVU, SAVU, TOKA).slice(0, 3);
            expectOneErrorAbout(LEWIS, placing(type, placements).validate(state));
        });

        test('rejects placing someone twice', () => {
            const placements = [...placeAll(SAVU, SAVU, TOKA, TOKA), { castawayId: LEWIS, tribeId: SAVU }];
            expect(placing(type, placements).validate(state)).toHaveLength(1);
        });

        test('reports every problem, not only the first', () => {
            state.eliminate(ALEXIS);
            const errors = placing(type, placeAll(SAVU, SAVU, UNKNOWN_TRIBE).slice(0, 3)).validate(state);
            // Alexis is out, Carter's tribe is unknown, and Lewis is left out
            expect(errors).toHaveLength(3);
        });
    });

    describe('apply', () => {
        test('puts everyone on their tribe', () => {
            placing(type, placeAll(SAVU, TOKA, SAVU, null)).apply(state);
            expect(currentTribes()).toEqual([SAVU, TOKA, SAVU, null]);
        });

        test('gives one outcome per tribe, including no tribe', () => {
            expect(placing(type, placeAll(SAVU, TOKA, SAVU, null)).apply(state)).toEqual([
                { outcomeType, castawayIds: [ALEXIS, CARTER], tribeId: SAVU },
                { outcomeType, castawayIds: [BRADY], tribeId: TOKA },
                { outcomeType, castawayIds: [LEWIS], tribeId: null },
            ]);
        });
    });
});

describe('swap from existing tribes', () => {
    beforeEach(() => {
        state.moveToTribe(ALEXIS, SAVU);
        state.moveToTribe(BRADY, SAVU);
        state.moveToTribe(CARTER, TOKA);
        state.moveToTribe(LEWIS, TOKA);
    });

    test('accepts someone staying on their tribe', () => {
        expect(placing('swap', placeAll(SAVU, TOKA, SAVU, TOKA)).validate(state)).toEqual([]);
    });

    test('moves people who cross over and keeps those who stay', () => {
        placing('swap', placeAll(SAVU, TOKA, SAVU, TOKA)).apply(state);
        expect(currentTribes()).toEqual([SAVU, TOKA, SAVU, TOKA]);
    });

    test('counts people who stay on their tribe as swapped', () => {
        expect(placing('swap', placeAll(SAVU, TOKA, SAVU, TOKA)).apply(state)).toEqual([
            { outcomeType: 'swappedToTribe', castawayIds: [ALEXIS, CARTER], tribeId: SAVU },
            { outcomeType: 'swappedToTribe', castawayIds: [BRADY, LEWIS], tribeId: TOKA },
        ]);
    });

    test('can take someone off their tribe', () => {
        placing('swap', placeAll(SAVU, SAVU, TOKA, null)).apply(state);
        expect(state.tribeOf(LEWIS)).toBeNull();
    });
});

describe('move', () => {
    beforeEach(() => {
        state.moveToTribe(ALEXIS, SAVU);
        state.moveToTribe(BRADY, TOKA);
    });

    describe('validate', () => {
        test('accepts a move to another tribe', () => {
            expect(move(ALEXIS, TOKA).validate(state)).toEqual([]);
        });

        test('accepts someone without a tribe joining one', () => {
            expect(move(LEWIS, TOKA).validate(state)).toEqual([]);
        });

        test('rejects someone who is out of the game', () => {
            state.eliminate(ALEXIS);
            expectOneErrorAbout(ALEXIS, move(ALEXIS, TOKA).validate(state));
        });

        test('rejects a castaway from another season', () => {
            expectOneErrorAbout(UNKNOWN_CASTAWAY, move(UNKNOWN_CASTAWAY, TOKA).validate(state));
        });

        test('rejects a tribe from another season', () => {
            expectOneErrorAbout(UNKNOWN_TRIBE, move(ALEXIS, UNKNOWN_TRIBE).validate(state));
        });

        test('rejects a move to the tribe they are already on', () => {
            expectOneErrorAbout(ALEXIS, move(ALEXIS, SAVU).validate(state));
        });

        test('reports both an unknown castaway and an unknown tribe', () => {
            expect(move(UNKNOWN_CASTAWAY, UNKNOWN_TRIBE).validate(state)).toHaveLength(2);
        });
    });

    describe('apply', () => {
        test('moves only that castaway', () => {
            move(ALEXIS, TOKA).apply(state);
            expect(currentTribes()).toEqual([TOKA, TOKA, null, null]);
        });

        test('gives a movedToTribe outcome', () => {
            expect(move(ALEXIS, TOKA).apply(state)).toEqual([
                { outcomeType: 'movedToTribe', castawayIds: [ALEXIS], tribeId: TOKA },
            ]);
        });
    });
});

describe('merge', () => {
    beforeEach(() => {
        state.moveToTribe(ALEXIS, SAVU);
        state.moveToTribe(BRADY, TOKA);
        state.moveToTribe(CARTER, TOKA);
    });

    describe('validate', () => {
        test('accepts a tribe in the season', () => {
            expect(merge(TOVUTO).validate(state)).toEqual([]);
        });

        test('rejects a tribe from another season', () => {
            expectOneErrorAbout(UNKNOWN_TRIBE, merge(UNKNOWN_TRIBE).validate(state));
        });
    });

    describe('apply', () => {
        test('puts everyone on the merged tribe, even someone without one', () => {
            merge(TOVUTO).apply(state);
            expect(currentTribes()).toEqual([TOVUTO, TOVUTO, TOVUTO, TOVUTO]);
        });

        test('gives one madeMerge outcome for everyone still in the game', () => {
            state.eliminate(BRADY);
            expect(merge(TOVUTO).apply(state)).toEqual([
                { outcomeType: 'madeMerge', castawayIds: [ALEXIS, CARTER, LEWIS], tribeId: TOVUTO },
            ]);
        });

        test('leaves someone who is out on their last tribe', () => {
            state.eliminate(BRADY);
            merge(TOVUTO).apply(state);
            expect(state.tribeOf(BRADY)).toBe(TOKA);
        });
    });
});

test.each([
    ['swap', () => placing('swap', placeAll(TOKA, TOKA, TOKA, TOKA))],
    ['move', () => move(ALEXIS, TOKA)],
    ['merge', () => merge(TOVUTO)],
])('validating a %s leaves the state alone', (_, createEvent) => {
    state.moveToTribe(ALEXIS, SAVU);
    createEvent().validate(state);
    expect(currentTribes()).toEqual([SAVU, null, null, null]);
});
