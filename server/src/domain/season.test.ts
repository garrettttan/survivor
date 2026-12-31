import { describe, expect, test } from 'vitest';
import type { GameEventPayload } from 'shared/game-event';
import { type ReplayEvent, type ReplayResult, Season } from './season.js';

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

function cried(castawayId: number): GameEventPayload {
    return { eventType: 'moment', momentType: 'cried', castawayId };
}

function inEpisode(episodeNumber: number, ...payloads: GameEventPayload[]): ReplayEvent[] {
    return payloads.map(payload => ({ episodeNumber, payload }));
}

function outcomesOf({ eventResults }: ReplayResult) {
    return eventResults.flatMap(({ outcomes }) => outcomes);
}

describe('replay', () => {
    test('starts with everyone in the game and on no tribe', () => {
        const { state, eventResults, errors } = season.replay([]);
        expect(state.activeIds()).toEqual([ALEXIS, BRADY]);
        expect(state.tribeOf(ALEXIS)).toBeNull();
        expect(eventResults).toEqual([]);
        expect(errors).toEqual([]);
    });

    test('applies events in order', () => {
        const { state, errors } = season.replay(inEpisode(1, start, move(ALEXIS, TOKA), move(ALEXIS, TOVUTO)));
        expect(errors).toEqual([]);
        expect(state.tribeOf(ALEXIS)).toBe(TOVUTO);
        expect(state.tribeOf(BRADY)).toBe(TOKA);
    });

    test("collects each event's outcomes and episode", () => {
        const { eventResults } = season.replay([...inEpisode(1, start), ...inEpisode(2, merge(TOVUTO))]);
        expect(eventResults.map(({ episodeNumber, outcomes }) => ({ episodeNumber, outcomes }))).toEqual([
            {
                episodeNumber: 1,
                outcomes: [
                    { outcomeType: 'startedOnTribe', castawayIds: [ALEXIS], tribeId: SAVU },
                    { outcomeType: 'startedOnTribe', castawayIds: [BRADY], tribeId: TOKA },
                ],
            },
            { episodeNumber: 2, outcomes: [{ outcomeType: 'madeMerge', castawayIds: [ALEXIS, BRADY], tribeId: TOVUTO }] },
        ]);
    });

    test('stops at the first invalid event', () => {
        const result = season.replay(inEpisode(1, start, move(ALEXIS, UNKNOWN_TRIBE), merge(TOVUTO)));
        // Only the move's error, and the merge never happens
        expect(result.errors).toEqual([expect.stringContaining(String(UNKNOWN_TRIBE))]);
        expect(result.state.tribeOf(ALEXIS)).toBe(SAVU);
        expect(outcomesOf(result).map(o => o.outcomeType)).toEqual(['startedOnTribe', 'startedOnTribe']);
    });

    test('catches an inserted event that breaks a later one', () => {
        const later = move(ALEXIS, TOKA);
        expect(season.replay(inEpisode(1, start, later)).errors).toEqual([]);
        // Alexis is already on Toka by the time the later move happens
        expect(season.replay(inEpisode(1, start, move(ALEXIS, TOKA), later)).errors).toHaveLength(1);
    });

    test('starts over each time', () => {
        season.replay(inEpisode(1, start, move(ALEXIS, TOKA)));
        expect(season.replay(inEpisode(1, start)).state.tribeOf(ALEXIS)).toBe(SAVU);
    });

    test('rejects crying twice in one episode', () => {
        const result = season.replay(inEpisode(1, cried(ALEXIS), cried(ALEXIS)));
        expect(result.errors).toEqual([expect.stringContaining(String(ALEXIS))]);
        expect(outcomesOf(result)).toEqual([{ outcomeType: 'criedOnCamera', castawayIds: [ALEXIS] }]);
    });

    test('accepts crying again in a later episode', () => {
        const result = season.replay([...inEpisode(1, cried(ALEXIS)), ...inEpisode(2, cried(ALEXIS))]);
        expect(result.errors).toEqual([]);
        expect(outcomesOf(result)).toHaveLength(2);
    });

    test('keeps tribes from one episode to the next', () => {
        const { state } = season.replay([...inEpisode(1, start), ...inEpisode(2, cried(ALEXIS))]);
        expect(state.tribeOf(ALEXIS)).toBe(SAVU);
    });
});
