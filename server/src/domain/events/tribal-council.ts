import type { GameEventPayload } from 'shared/game-event';
import { GameEvent } from '../game-event.js';
import type { GameState } from '../game-state.js';
import type { Outcome } from '../outcome.js';
import { AdvantageEvent } from './advantage-event.js';

type TribalCouncilPayload = Extract<GameEventPayload, { eventType: 'tribalCouncil' }>;
type Step = TribalCouncilPayload['steps'][number];
type AdvantagePayload = Extract<Step, { eventType: 'advantage' }>;
type VotePayload = Extract<Step, { eventType: 'vote' }>;

export class TribalCouncil extends GameEvent {
    private readonly advantageEvents: AdvantagePayload[];
    private readonly voteRounds: VotePayload[];

    constructor(private readonly payload: TribalCouncilPayload) {
        super();
        this.advantageEvents = payload.steps.filter(step => step.eventType === 'advantage');
        this.voteRounds = payload.steps.filter(step => step.eventType === 'vote');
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

        this.advantageEvents.flatMap(involvedIds).forEach(checkAttended);
        errors.push(...this.advantageErrors(state));

        checkAttended(payload.eliminatedId);
        const safeIds = new Set<number>();
        payload.safe.forEach(({ castawayId, reason }) => {
            checkAttended(castawayId);
            if (safeIds.has(castawayId)) {
                errors.push(`Castaway ${castawayId} is listed as safe more than once`);
            }
            safeIds.add(castawayId);
            // Can't check that it was an idol, because advantages only have names
            if (reason === 'idol' && !this.advantageEvents.some(event => wasPlayedOn(event, castawayId))) {
                errors.push(`Castaway ${castawayId} is safe with an idol, but no advantage was played on them`);
            }
        });
        if (safeIds.has(payload.eliminatedId)) {
            errors.push(`Castaway ${payload.eliminatedId} was safe, so can't have gone home`);
        }

        // Rocks can go without, for seasons whose tied votes weren't recorded
        if (payload.result !== 'rocks' && this.voteRounds.length === 0) {
            errors.push('Someone was voted out, but there was no vote');
        }
        this.voteRounds.forEach(({ votes }) => {
            const voterIds = new Set<number>();
            votes.forEach(({ voterId, targetId }) => {
                checkAttended(voterId);
                checkAttended(targetId);
                if (voterId === targetId) {
                    errors.push(`Castaway ${voterId} can't vote for themselves`);
                }
                if (voterIds.has(voterId)) {
                    errors.push(`Castaway ${voterId} voted more than once in the same round`);
                }
                voterIds.add(voterId);
            });
        });
        return errors;
    }

    apply(state: GameState): Outcome[] {
        const { payload } = this;
        const { eliminatedId, joinsJury } = payload;
        const countedRound = payload.result === 'rocks' ? undefined : this.voteRounds.at(-1);
        const outcomes = payload.steps.flatMap(step => {
            if (step.eventType === 'advantage') return new AdvantageEvent(step).apply(state);
            if (step === countedRound) return this.voteOutcomes(step.votes);
            return uncountedVoteOutcomes(step.votes, this.voteRounds.indexOf(step) + 1);
        });
        outcomes.push({
            outcomeType: payload.result === 'rocks' ? 'wentHomeOnRocks' : 'votedOut',
            castawayIds: [eliminatedId],
        });
        if (joinsJury) {
            outcomes.push({ outcomeType: 'joinedJury', castawayIds: [eliminatedId] });
        }
        state.eliminate(eliminatedId);
        return outcomes;
    }

    /** Stops at the first invalid one, since later ones build on it. */
    private advantageErrors(state: GameState): string[] {
        const copy = state.clone();
        for (const payload of this.advantageEvents) {
            const event = new AdvantageEvent(payload);
            const errors = event.validate(copy);
            if (errors.length > 0) return errors;
            event.apply(copy);
        }
        return [];
    }

    /** For each castaway who got votes, most votes first: one outcome for the voters and one for receiving them. */
    private voteOutcomes(votes: VotePayload['votes']): Outcome[] {
        const { eliminatedId, safe } = this.payload;
        return groupByTarget(votes).flatMap(({ targetId, voterIds }): Outcome[] => [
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

function uncountedVoteOutcomes(votes: VotePayload['votes'], roundNumber: number): Outcome[] {
    return groupByTarget(votes).map(({ targetId, voterIds }) => (
        { outcomeType: 'castUncountedVotes', castawayIds: voterIds, targetId, roundNumber }
    ));
}

/** Most votes first. */
function groupByTarget(votes: VotePayload['votes']): { targetId: number, voterIds: number[] }[] {
    const voterIdsByTarget = new Map<number, number[]>();
    votes.forEach(({ voterId, targetId }) => {
        voterIdsByTarget.set(targetId, [...(voterIdsByTarget.get(targetId) ?? []), voterId]);
    });
    return [...voterIdsByTarget]
        .map(([targetId, voterIds]) => ({ targetId, voterIds }))
        .sort((a, b) => b.voterIds.length - a.voterIds.length);
}

function involvedIds(event: AdvantagePayload): number[] {
    switch (event.action) {
        case 'gave':
            return [event.castawayId, event.recipientId];
        case 'stole':
            return [event.castawayId, event.stolenFromId];
        case 'played':
            return event.targetId === null ? [event.castawayId] : [event.castawayId, event.targetId];
    }
}

function wasPlayedOn(event: AdvantagePayload, castawayId: number): boolean {
    // No target means they played it on themselves
    return event.action === 'played' && (event.targetId ?? event.castawayId) === castawayId;
}
