import type { GameEventPayload } from 'shared/game-event';
import { GameEvent } from '../game-event.js';
import type { GameState } from '../game-state.js';
import type { Outcome } from '../outcome.js';

type ChallengePayload = Extract<GameEventPayload, { eventType: 'challenge' }>;

export class Challenge extends GameEvent {

    constructor(private readonly payload: ChallengePayload) {
        super();
    }

    validate(state: GameState): string[] {
        const { payload } = this;
        const errors: string[] = [];
        switch (payload.format) {
            case 'individual':
                // Checked together because the winner can't also sit out
                errors.push(...this.castawayErrors(state, [payload.winnerId, ...payload.satOutIds]));
                break;
            case 'tribe':
                errors.push(...this.castawayErrors(state, payload.satOutIds));
                errors.push(...this.tribeErrors(state, payload.firstTribeId, payload.secondTribeId));
                break;
            case 'teams': {
                const listedIds = [...payload.teams.flatMap(team => team.castawayIds), ...payload.satOutIds];
                errors.push(...this.castawayErrors(state, listedIds));
                state.activeIds().forEach(castawayId => {
                    if (!listedIds.includes(castawayId)) {
                        errors.push(`Castaway ${castawayId} isn't on a team and didn't sit out`);
                    }
                });
                if (payload.teams.filter(team => team.place === 1).length !== 1) {
                    errors.push('Exactly one team has to place 1st');
                }
                const secondCount = payload.teams.filter(team => team.place === 2).length;
                if (secondCount > 1) {
                    errors.push('Only one team can place 2nd');
                }
                if (secondCount > 0 && payload.teams.length < 3) {
                    errors.push('2nd place only counts with three or more teams');
                }
                break;
            }
        }

        const { prize, broughtOnRewardIds } = payload;
        if (prize === 'immunity' && broughtOnRewardIds.length > 0) {
            errors.push("Nobody can be brought on a reward when the challenge doesn't have one");
        }
        errors.push(...this.castawayErrors(state, broughtOnRewardIds));
        this.idsInPlace(state, 1).forEach(castawayId => {
            if (broughtOnRewardIds.includes(castawayId)) {
                errors.push(`Castaway ${castawayId} won, so can't also be brought on the reward`);
            }
        });
        return errors;
    }

    apply(state: GameState): Outcome[] {
        const { format, prize, broughtOnRewardIds, satOutIds } = this.payload;
        // A challenge for both only scores as immunity
        const isImmunity = prize !== 'reward';
        const outcomes: Outcome[] = [];
        if (format === 'individual') {
            outcomes.push({
                outcomeType: isImmunity ? 'wonIndividualImmunity' : 'wonIndividualReward',
                castawayIds: this.idsInPlace(state, 1),
            });
        } else {
            outcomes.push({
                outcomeType: isImmunity ? 'wonTeamImmunity' : 'wonTeamReward',
                castawayIds: this.idsInPlace(state, 1),
                tribeId: this.tribeInPlace(1),
            }, {
                outcomeType: isImmunity ? 'wonTeamImmunitySecond' : 'wonTeamRewardSecond',
                castawayIds: this.idsInPlace(state, 2),
                tribeId: this.tribeInPlace(2),
            });
        }
        outcomes.push(
            { outcomeType: 'broughtOnReward', castawayIds: broughtOnRewardIds },
            { outcomeType: 'satOut', castawayIds: satOutIds },
        );
        return outcomes.filter(({ castawayIds }) => castawayIds.length > 0);
    }

    /** Everyone who competed for the winner or runner-up. Empty when nobody took that place. */
    private idsInPlace(state: GameState, place: 1 | 2): number[] {
        const { payload } = this;
        switch (payload.format) {
            case 'individual':
                return place === 1 ? [payload.winnerId] : [];
            case 'tribe': {
                const tribeId = this.tribeInPlace(place);
                if (tribeId === null) return [];
                return state.membersOf(tribeId).filter(id => !payload.satOutIds.includes(id));
            }
            case 'teams':
                return payload.teams.find(team => team.place === place)?.castawayIds ?? [];
        }
    }

    /** Null when no tribe took that place, or the challenge wasn't between tribes. */
    private tribeInPlace(place: 1 | 2): number | null {
        const { payload } = this;
        if (payload.format !== 'tribe') return null;
        return (place === 1 ? payload.firstTribeId : payload.secondTribeId) ?? null;
    }

    /** Checks that every castaway is still in the game and none is listed twice. */
    private castawayErrors(state: GameState, castawayIds: number[]): string[] {
        const errors: string[] = [];
        const seenIds = new Set<number>();
        castawayIds.forEach(castawayId => {
            if (!state.isActive(castawayId)) {
                errors.push(`Castaway ${castawayId} isn't in the game`);
            }
            if (seenIds.has(castawayId)) {
                errors.push(`Castaway ${castawayId} is listed more than once`);
            }
            seenIds.add(castawayId);
        });
        return errors;
    }

    private tribeErrors(state: GameState, firstTribeId: number, secondTribeId?: number): string[] {
        const errors: string[] = [];
        const checkTribe = (tribeId: number, place: 1 | 2) => {
            if (!state.hasTribe(tribeId)) {
                errors.push(`Tribe ${tribeId} isn't in this season`);
            } else if (this.idsInPlace(state, place).length === 0) {
                errors.push(`Tribe ${tribeId} had nobody competing`);
            }
        };
        checkTribe(firstTribeId, 1);
        if (secondTribeId === undefined) return errors;

        if (secondTribeId === firstTribeId) {
            errors.push(`Tribe ${firstTribeId} can't place both 1st and 2nd`);
            return errors;
        }
        checkTribe(secondTribeId, 2);
        const tribesInPlay = new Set(state.activeIds().map(id => state.tribeOf(id)).filter(id => id !== null));
        if (tribesInPlay.size < 3) {
            errors.push('2nd place only counts with three or more tribes');
        }
        return errors;
    }
}
