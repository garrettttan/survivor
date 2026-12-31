import type { GameEventPayload } from 'shared/game-event';
import { GameEvent } from '../game-event.js';
import type { GameState } from '../game-state.js';
import type { Outcome } from '../outcome.js';

type TribalCouncilPayload = Extract<GameEventPayload, { eventType: 'tribalCouncil' }>;

export class TribalCouncil extends GameEvent {

    constructor(private readonly payload: TribalCouncilPayload) {
        super();
    }

    validate(state: GameState): string[] {
        const { payload } = this;
        if (!state.hasTribe(payload.tribeId)) return [`Tribe ${payload.tribeId} isn't in this season`];

        const errors: string[] = [];
        const attendeeIds = state.membersOf(payload.tribeId);
        const checkAttended = (castawayId: number) => {
            if (!attendeeIds.includes(castawayId)) {
                errors.push(`Castaway ${castawayId} wasn't at this Tribal Council`);
            }
        };

        checkAttended(payload.eliminatedId);
        const safeIds = new Set<number>();
        payload.safe.forEach(({ castawayId }) => {
            checkAttended(castawayId);
            if (safeIds.has(castawayId)) {
                errors.push(`Castaway ${castawayId} is listed as safe more than once`);
            }
            safeIds.add(castawayId);
        });
        if (safeIds.has(payload.eliminatedId)) {
            errors.push(`Castaway ${payload.eliminatedId} was safe, so can't have gone home`);
        }
        if (payload.result === 'rocks') return errors;

        const voterIds = new Set<number>();
        payload.votes.forEach(({ voterId, targetId }) => {
            checkAttended(voterId);
            checkAttended(targetId);
            if (voterId === targetId) {
                errors.push(`Castaway ${voterId} can't vote for themselves`);
            }
            if (voterIds.has(voterId)) {
                errors.push(`Castaway ${voterId} voted more than once`);
            }
            voterIds.add(voterId);
        });
        return errors;
    }

    apply(state: GameState): Outcome[] {
        const { payload } = this;
        const { eliminatedId, joinsJury } = payload;
        const outcomes: Outcome[] = payload.result === 'rocks'
            ? [{ outcomeType: 'wentHomeOnRocks', castawayIds: [eliminatedId] }]
            : [...this.voteOutcomes(payload.votes), { outcomeType: 'votedOut', castawayIds: [eliminatedId] }];
        if (joinsJury) {
            outcomes.push({ outcomeType: 'joinedJury', castawayIds: [eliminatedId] });
        }
        state.eliminate(eliminatedId);
        return outcomes;
    }

    /** For each castaway who got votes, most votes first: one outcome for the voters and one for receiving them. */
    private voteOutcomes(votes: { voterId: number, targetId: number }[]): Outcome[] {
        const { eliminatedId, safe } = this.payload;
        const voterIdsByTarget = new Map<number, number[]>();
        votes.forEach(({ voterId, targetId }) => {
            voterIdsByTarget.set(targetId, [...(voterIdsByTarget.get(targetId) ?? []), voterId]);
        });
        return [...voterIdsByTarget]
            .sort(([, a], [, b]) => b.length - a.length)
            .flatMap(([targetId, voterIds]): Outcome[] => [
                {
                    outcomeType: targetId === eliminatedId ? 'votedCorrectly' : 'votedIncorrectly',
                    castawayIds: voterIds,
                    targetId,
                },
                {
                    outcomeType: safe.some(s => s.castawayId === targetId) ? 'receivedNullifiedVote' : 'receivedVote',
                    castawayIds: [targetId],
                    voterIds,
                },
            ]);
    }
}
