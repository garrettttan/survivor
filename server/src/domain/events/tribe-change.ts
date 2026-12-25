import type { GameEventPayload } from 'shared/game-event';
import { GameEvent } from '../game-event.js';
import type { GameState } from '../game-state.js';
import type { Outcome } from '../outcome.js';

type TribeChangePayload = Extract<GameEventPayload, { eventType: 'tribeChange' }>;

export class TribeChange extends GameEvent {

    constructor(private readonly payload: TribeChangePayload) {
        super();
    }

    validate(state: GameState): string[] {
        const errors: string[] = [];
        switch (this.payload.tribeChangeType) {
            case 'start':
            case 'swap': {
                const placedCastaways = new Set<number>();
                this.payload.placements.forEach(({ castawayId, tribeId }) => {
                    if (!state.isActive(castawayId)) {
                        errors.push(`Castaway ${castawayId} isn't in the game`);
                    }
                    if (tribeId !== null && !state.hasTribe(tribeId)) {
                        errors.push(`Tribe ${tribeId} isn't in this season`);
                    }
                    if (placedCastaways.has(castawayId)) {
                        errors.push(`Castaway ${castawayId} is placed more than once`);
                    }
                    placedCastaways.add(castawayId);
                });
                state.activeIds().forEach(castawayId => {
                    if (!placedCastaways.has(castawayId)) {
                        errors.push(`Castaway ${castawayId} is not placed`);
                    }
                });
                break;
            }
            case 'move': {
                const { castawayId, tribeId } = this.payload;
                if (!state.isActive(castawayId)) {
                    errors.push(`Castaway ${castawayId} isn't in the game`);
                } else if (state.tribeOf(castawayId) === tribeId) {
                    errors.push(`Castaway ${castawayId} is already on tribe ${tribeId}`);
                }
                if (!state.hasTribe(tribeId)) {
                    errors.push(`Tribe ${tribeId} isn't in this season`);
                }
                break;
            }
            case 'merge': {
                if (!state.hasTribe(this.payload.tribeId)) {
                    errors.push(`Tribe ${this.payload.tribeId} isn't in this season`);
                }
                break;
            }
        }
        return errors;
    }

    apply(state: GameState): Outcome[] {
        const outcomes: Outcome[] = [];
        switch (this.payload.tribeChangeType) {
            case 'start':
            case 'swap': {
                this.payload.placements.forEach(({ castawayId, tribeId }) => state.moveToTribe(castawayId, tribeId));
                break;
            }
            case 'merge': {
                const { tribeId } = this.payload;
                state.activeIds().forEach(id => {
                    state.moveToTribe(id, tribeId);
                    outcomes.push({
                        castawayId: id,
                        outcomeType: 'madeMerge',
                    });
                });
                break;
            }
            case 'move': {
                const { castawayId, tribeId } = this.payload;
                state.moveToTribe(castawayId, tribeId);
                break;
            }
        }
        return outcomes;
    }
}
