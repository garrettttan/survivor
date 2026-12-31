import type { GameEventPayload } from 'shared/game-event';
import { GameEvent } from '../game-event.js';
import type { GameState } from '../game-state.js';
import type { Outcome } from '../outcome.js';

type TribeChangePayload = Extract<GameEventPayload, { eventType: 'tribeChange' }>;

export class TribeChange extends GameEvent {

    constructor(private readonly payload: TribeChangePayload) {
        super();
    }

    label(): string {
        switch (this.payload.tribeChangeType) {
            case 'start':
                return 'Starting tribes';
            case 'swap':
                return 'Tribe swap';
            case 'merge':
                return 'Merge';
            case 'move':
                return 'Tribe change';
        }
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
        switch (this.payload.tribeChangeType) {
            case 'start':
            case 'swap': {
                const castawayIdsByTribe: Map<number | null, number[]> = new Map();
                this.payload.placements.forEach(({ castawayId, tribeId }) => {
                    const castawayIds = castawayIdsByTribe.get(tribeId) ?? [];
                    castawayIds.push(castawayId);
                    castawayIdsByTribe.set(tribeId, castawayIds);
                    state.moveToTribe(castawayId, tribeId);
                });
                const outcomes: Outcome[] = [];
                // A swap includes castaways placed on the same tribe again, because everyone gets a new buff
                const outcomeType = this.payload.tribeChangeType === 'start' ? 'startedOnTribe' : 'swappedToTribe';
                for (const [tribeId, castawayIds] of castawayIdsByTribe) {
                    outcomes.push({
                        outcomeType: outcomeType,
                        castawayIds: castawayIds,
                        tribeId: tribeId,
                    });
                }
                return outcomes;
            }
            case 'merge': {
                const { tribeId } = this.payload;
                state.moveAllToTribe(state.activeIds(), tribeId);
                return [{
                    outcomeType: 'madeMerge',
                    castawayIds: state.activeIds(),
                    tribeId: tribeId,
                }];
            }
            case 'move': {
                const { castawayId, tribeId } = this.payload;
                state.moveToTribe(castawayId, tribeId);
                return [{
                    outcomeType: 'movedToTribe',
                    castawayIds: [castawayId],
                    tribeId: tribeId,
                }];
            }
        }
    }
}
