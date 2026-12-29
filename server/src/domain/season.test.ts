import { describe, expect, test } from 'vitest';
import type { GameEventPayload } from 'shared/game-event';
import { Season } from './season.js';

const SAVU = 1;
const TOKA = 2;
const TOVUTO = 3;
const UNKNOWN_TRIBE = 999;

const ALEXIS = 101;
const BRADY = 102;

const season = new Season([ALEXIS, BRADY], [SAVU, TOKA, TOVUTO]);

const start: GameEventPayload = {
    eventType: 'tribeChange',
    tribeChangeType: 'start',
    placements: [{ castawayId: ALEXIS, tribeId: SAVU }, { castawayId: BRADY, tribeId: TOKA }],
};

function move(castawayId: number, tribeId: number): GameEventPayload {
    return { eventType: 'tribeChange', tribeChangeType: 'move', castawayId, tribeId };
}

function merge(tribeId: number): GameEventPayload {
    return { eventType: 'tribeChange', tribeChangeType: 'merge', tribeId };
}

describe('replay', () => {
    test('starts with everyone in the game and on no tribe', () => {
        const { state, outcomes, errors } = season.replay([]);
        expect(state.activeIds()).toEqual([ALEXIS, BRADY]);
        expect(state.tribeOf(ALEXIS)).toBeNull();
        expect(outcomes).toEqual([]);
        expect(errors).toEqual([]);
    });

    test('applies events in order', () => {
        const { state, errors } = season.replay([start, move(ALEXIS, TOKA), move(ALEXIS, TOVUTO)]);
        expect(errors).toEqual([]);
        expect(state.tribeOf(ALEXIS)).toBe(TOVUTO);
        expect(state.tribeOf(BRADY)).toBe(TOKA);
    });

    test('collects outcomes', () => {
        const { outcomes } = season.replay([start, merge(TOVUTO)]);
        expect(outcomes).toEqual([
            { castawayId: ALEXIS, outcomeType: 'madeMerge' },
            { castawayId: BRADY, outcomeType: 'madeMerge' },
        ]);
    });

    test('stops at the first invalid event', () => {
        const { state, outcomes, errors } = season.replay([start, move(ALEXIS, UNKNOWN_TRIBE), merge(TOVUTO)]);
        // Only the move's error, and the merge never happens
        expect(errors).toEqual([expect.stringContaining(String(UNKNOWN_TRIBE))]);
        expect(state.tribeOf(ALEXIS)).toBe(SAVU);
        expect(outcomes).toEqual([]);
    });

    test('catches an inserted event that breaks a later one', () => {
        const later = move(ALEXIS, TOKA);
        expect(season.replay([start, later]).errors).toEqual([]);
        // Alexis is already on Toka by the time the later move happens
        expect(season.replay([start, move(ALEXIS, TOKA), later]).errors).toHaveLength(1);
    });

    test('starts over each time', () => {
        season.replay([start, move(ALEXIS, TOKA)]);
        expect(season.replay([start]).state.tribeOf(ALEXIS)).toBe(SAVU);
    });
});
