import type { GameState } from './game-state.js';
import type { Outcome } from './outcome.js';

export abstract class GameEvent {

    /** The label shown on the event in the client UI. */
    abstract label(): string;

    /** Problems that stop this event from being saved. Empty when it's valid. */
    abstract validate(state: GameState): string[];

    /** Updates the state and returns what each castaway did. Only called once validate passes. */
    abstract apply(state: GameState): Outcome[];
}