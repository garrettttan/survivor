import type { GameEventPayload } from 'shared/game-event';
import { GameEvent } from '../game-event.js';
import type { GameState } from '../game-state.js';
import type { Outcome } from '../outcome.js';

type MomentPayload = Extract<GameEventPayload, { eventType: 'moment' }>;

export class Moment extends GameEvent {

    constructor(private readonly payload: MomentPayload) {
        super();
    }

    label(): string {
        return 'Moment';
    }

    validate(state: GameState): string[] {
        const { momentType, castawayId } = this.payload;
        const errors: string[] = [];
        if (!state.isActive(castawayId)) {
            errors.push(`Castaway ${castawayId} isn't in the game`);
        }
        switch (momentType) {
            case 'cried':
                if (state.hasCried(castawayId)) {
                    errors.push(`Castaway ${castawayId} has already been marked as crying this episode`);
                }
                break;
        }
        return errors;
    }

    apply(state: GameState): Outcome[] {
        const { momentType, castawayId } = this.payload;
        switch (momentType) {
            case 'cried':
                state.markCried(castawayId);
                return [{ outcomeType: 'criedOnCamera', castawayIds: [castawayId] }];
            case 'iconic':
                return [{ outcomeType: 'hadIconicMoment', castawayIds: [castawayId], details: this.payload.details }];
        }
    }
}