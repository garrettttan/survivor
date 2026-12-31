import { beforeEach, describe, expect, test } from 'vitest';
import type { GameEventPayload } from 'shared/game-event';
import { GameState } from '../game-state.js';
import { Challenge } from './challenge.js';

type ChallengePayload = Extract<GameEventPayload, { eventType: 'challenge' }>;
type Common = Partial<Pick<ChallengePayload, 'prize' | 'satOutIds' | 'broughtOnRewardIds'>>;
type Team = Extract<ChallengePayload, { format: 'teams' }>['teams'][number];

const SAVU = 1;
const TOKA = 2;
const TOVUTO = 3;
const UNKNOWN_TRIBE = 999;

const ALEXIS = 101;
const BRADY = 102;
const CARTER = 103;
const LEWIS = 104;
const UNKNOWN_CASTAWAY = 888;

const defaults = { eventType: 'challenge', prize: 'immunity', satOutIds: [], broughtOnRewardIds: [] } as const;

let state: GameState;

function individual(winnerId: number, common: Common = {}) {
    return new Challenge({ ...defaults, ...common, format: 'individual', winnerId });
}

function tribe(firstTribeId: number, secondTribeId?: number, common: Common = {}) {
    return new Challenge({ ...defaults, ...common, format: 'tribe', firstTribeId, secondTribeId });
}

function teams(teams: Team[], common: Common = {}) {
    return new Challenge({ ...defaults, ...common, format: 'teams', teams });
}

/** Expects a single error that contains the text or ID, without fixing its exact wording. */
function expectOneErrorAbout(about: number | string, errors: string[]) {
    expect(errors).toEqual([expect.stringContaining(String(about))]);
}

// Alexis and Brady are on Savu, Carter on Toka and Lewis on Tovuto
beforeEach(() => {
    state = new GameState([ALEXIS, BRADY, CARTER, LEWIS], [SAVU, TOKA, TOVUTO]);
    state.moveAllToTribe([ALEXIS, BRADY], SAVU);
    state.moveToTribe(CARTER, TOKA);
    state.moveToTribe(LEWIS, TOVUTO);
});

describe('individual', () => {
    test.each([
        ['immunity', 'wonIndividualImmunity'],
        ['reward', 'wonIndividualReward'],
        ['both', 'wonIndividualImmunity'],
    ] as const)('for %s gives %s', (prize, outcomeType) => {
        const event = individual(ALEXIS, { prize });
        expect(event.validate(state)).toEqual([]);
        expect(event.apply(state)).toEqual([{ outcomeType, castawayIds: [ALEXIS] }]);
    });

    test('rejects a winner who is out of the game', () => {
        state.eliminate(ALEXIS);
        expectOneErrorAbout(ALEXIS, individual(ALEXIS).validate(state));
    });

    test('rejects a winner who sat out', () => {
        expectOneErrorAbout(ALEXIS, individual(ALEXIS, { satOutIds: [ALEXIS] }).validate(state));
    });
});

describe('tribe', () => {
    test('gives 1st and 2nd place, leaving out those who sat out', () => {
        const event = tribe(SAVU, TOKA, { satOutIds: [BRADY] });
        expect(event.validate(state)).toEqual([]);
        expect(event.apply(state)).toEqual([
            { outcomeType: 'wonTeamImmunity', castawayIds: [ALEXIS], tribeId: SAVU },
            { outcomeType: 'wonTeamImmunitySecond', castawayIds: [CARTER], tribeId: TOKA },
            { outcomeType: 'satOut', castawayIds: [BRADY] },
        ]);
    });

    test('leaves out members who are out of the game', () => {
        state.eliminate(BRADY);
        expect(tribe(SAVU).apply(state)).toEqual([
            { outcomeType: 'wonTeamImmunity', castawayIds: [ALEXIS], tribeId: SAVU },
        ]);
    });

    test('gives reward outcomes for a reward', () => {
        expect(tribe(TOKA, TOVUTO, { prize: 'reward' }).apply(state)).toEqual([
            { outcomeType: 'wonTeamReward', castawayIds: [CARTER], tribeId: TOKA },
            { outcomeType: 'wonTeamRewardSecond', castawayIds: [LEWIS], tribeId: TOVUTO },
        ]);
    });

    test('rejects a tribe from another season', () => {
        expectOneErrorAbout(UNKNOWN_TRIBE, tribe(UNKNOWN_TRIBE).validate(state));
        expectOneErrorAbout(UNKNOWN_TRIBE, tribe(SAVU, UNKNOWN_TRIBE).validate(state));
    });

    test('rejects a tribe with nobody competing', () => {
        expectOneErrorAbout(TOKA, tribe(TOKA, undefined, { satOutIds: [CARTER] }).validate(state));
    });

    test('rejects the same tribe in both places', () => {
        expectOneErrorAbout(SAVU, tribe(SAVU, SAVU).validate(state));
    });

    test('rejects 2nd place with only two tribes left', () => {
        state.eliminate(LEWIS);
        expectOneErrorAbout('three or more tribes', tribe(SAVU, TOKA).validate(state));
    });
});

describe('teams', () => {
    const alexisAndCarter: Team = { castawayIds: [ALEXIS, CARTER], place: 1 };

    test('gives each place its team', () => {
        const event = teams([
            { castawayIds: [BRADY], place: 2 },
            { castawayIds: [LEWIS], place: null },
            alexisAndCarter,
        ]);
        expect(event.validate(state)).toEqual([]);
        expect(event.apply(state)).toEqual([
            { outcomeType: 'wonTeamImmunity', castawayIds: [ALEXIS, CARTER], tribeId: null },
            { outcomeType: 'wonTeamImmunitySecond', castawayIds: [BRADY], tribeId: null },
        ]);
    });

    test('rejects leaving out someone still in the game', () => {
        expectOneErrorAbout(LEWIS, teams([alexisAndCarter, { castawayIds: [BRADY], place: null }]).validate(state));
    });

    test('rejects someone on two teams', () => {
        const event = teams([alexisAndCarter, { castawayIds: [ALEXIS, BRADY, LEWIS], place: null }]);
        expectOneErrorAbout(ALEXIS, event.validate(state));
    });

    test('rejects someone on a team who sat out', () => {
        const event = teams([alexisAndCarter, { castawayIds: [BRADY, LEWIS], place: null }], { satOutIds: [LEWIS] });
        expectOneErrorAbout(LEWIS, event.validate(state));
    });

    test.each([
        ['no winner', [null, null, null], '1st'],
        ['two winners', [1, 1, null], '1st'],
        ['two runners-up', [1, 2, 2], '2nd'],
    ] as const)('rejects %s', (_, [first, second, third], about) => {
        const event = teams([
            { castawayIds: [ALEXIS, BRADY], place: first },
            { castawayIds: [CARTER], place: second },
            { castawayIds: [LEWIS], place: third },
        ]);
        expectOneErrorAbout(about, event.validate(state));
    });

    test('rejects 2nd place with only two teams', () => {
        const event = teams([alexisAndCarter, { castawayIds: [BRADY, LEWIS], place: 2 }]);
        expectOneErrorAbout('three or more teams', event.validate(state));
    });
});

describe('sitting out and being brought on a reward', () => {
    test('gives an outcome for each, even when the challenge was also for immunity', () => {
        const event = individual(ALEXIS, { prize: 'both', satOutIds: [LEWIS], broughtOnRewardIds: [BRADY, CARTER] });
        expect(event.validate(state)).toEqual([]);
        expect(event.apply(state)).toEqual([
            { outcomeType: 'wonIndividualImmunity', castawayIds: [ALEXIS] },
            { outcomeType: 'broughtOnReward', castawayIds: [BRADY, CARTER] },
            { outcomeType: 'satOut', castawayIds: [LEWIS] },
        ]);
    });

    test.each(['satOutIds', 'broughtOnRewardIds'] as const)('rejects a repeated or unknown castaway in %s', key => {
        expectOneErrorAbout(BRADY, individual(ALEXIS, { prize: 'reward', [key]: [BRADY, BRADY] }).validate(state));
        expectOneErrorAbout(
            UNKNOWN_CASTAWAY, individual(ALEXIS, { prize: 'reward', [key]: [UNKNOWN_CASTAWAY] }).validate(state),
        );
    });

    test('rejects bringing someone from the winning tribe', () => {
        const event = tribe(SAVU, undefined, { prize: 'reward', broughtOnRewardIds: [ALEXIS] });
        expectOneErrorAbout(ALEXIS, event.validate(state));
    });

    test('rejects bringing someone when there was no reward', () => {
        expectOneErrorAbout('reward', individual(ALEXIS, { broughtOnRewardIds: [BRADY] }).validate(state));
    });
});
