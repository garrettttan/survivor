import type { GameEventPayload } from 'shared/game-event';
import { GameEvent } from '../game-event.js';
import type { GameState } from '../game-state.js';
import type { Outcome } from '../outcome.js';

type AdvantagePayload = Extract<GameEventPayload, { eventType: 'advantage' }>;

export class AdvantageEvent extends GameEvent {

    constructor(private readonly payload: AdvantagePayload) {
        super();
    }

    validate(state: GameState): string[] {
        const { castawayId } = this.payload;
        const errors: string[] = [];
        if (!state.isActive(castawayId)) {
            errors.push(`Castaway ${castawayId} isn't in the game`);
        }
        switch (this.payload.action) {
            case 'found': {
                const { id, name } = this.payload.advantage;
                const holderId = state.holderOf(id);
                if (holderId !== null) {
                    errors.push(`Castaway ${holderId} already holds advantage ${id}`);
                }
                if (state.isAdvantageNameTaken(name, id)) {
                    errors.push(`This season already has an advantage named "${name}"`);
                }
                break;
            }
            case 'gave':
                this.validateHolder(state, castawayId, errors);
                this.validateOtherCastaway(state, this.payload.recipientId, errors);
                break;
            case 'expired':
                this.validateHolder(state, castawayId, errors);
                break;
        }
        return errors;
    }

    apply(state: GameState): Outcome[] {
        const { castawayId } = this.payload;
        switch (this.payload.action) {
            case 'found': {
                const { id, name } = this.payload.advantage;
                state.addAdvantage(id, name, castawayId);
                return [{ outcomeType: 'foundAdvantage', castawayIds: [castawayId], advantageName: name }];
            }
            case 'gave': {
                const { advantageId } = this.payload;
                const advantageName = state.advantageName(advantageId);
                const { recipientId } = this.payload;
                state.setAdvantageHolder(advantageId, recipientId);
                return [
                    { outcomeType: 'gaveAdvantage', castawayIds: [castawayId], advantageName, otherCastawayId: recipientId },
                    { outcomeType: 'receivedAdvantage', castawayIds: [recipientId], advantageName, otherCastawayId: castawayId },
                ];
            }
            case 'expired':
                const { advantageId } = this.payload;
                const advantageName = state.advantageName(advantageId);
                state.setAdvantageHolder(advantageId, null);
                return [{ outcomeType: 'advantageExpired', castawayIds: [castawayId], advantageName }];
        }
    }

    private validateHolder(state: GameState, holderId: number, errors: string[]): void {
        if (this.payload.action !== 'found' && state.holderOf(this.payload.advantageId) !== holderId) {
            errors.push(`Castaway ${holderId} doesn't hold advantage ${this.payload.advantageId}`);
        }
    }

    /** Checks the second castaway involved, such as who it was given to. */
    private validateOtherCastaway(state: GameState, otherCastawayId: number, errors: string[]): void {
        if (otherCastawayId === this.payload.castawayId) {
            errors.push(`Castaway ${otherCastawayId} can't be both castaways in this event`);
        } else if (!state.isActive(otherCastawayId)) {
            errors.push(`Castaway ${otherCastawayId} isn't in the game`);
        }
    }
}
