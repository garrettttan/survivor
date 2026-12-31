import type { GameEventPayload } from 'shared/game-event';
import { createGameEvent } from './create-game-event.js';
import type { GameEvent } from './game-event.js';
import { GameState } from './game-state.js';
import type { Outcome } from './outcome.js';

export interface ReplayEvent {
    episodeNumber: number;
    payload: GameEventPayload;
}

export interface ReplayEventResult {
    episodeNumber: number;
    event: GameEvent;
    outcomes: Outcome[];
}

export interface ReplayResult {
    /** The game after the last event that was applied. */
    state: GameState;
    eventResults: ReplayEventResult[];
    /** Problems with the event the replay stopped at. Empty when every event is valid. */
    errors: string[];
}

export class Season {

    constructor(
        private readonly castawayIds: number[],
        private readonly tribeIds: number[],
    ) { }

    /**
     * Takes events in the order they happened, so each episode's are next to each other. Stops at the first invalid one,
     * since later events build on it.
     */
    replay(events: ReplayEvent[]): ReplayResult {
        const state = new GameState(this.castawayIds, this.tribeIds);
        const eventResults: ReplayEventResult[] = [];
        let currentEpisode: number | null = null;
        for (const { episodeNumber, payload } of events) {
            if (episodeNumber !== currentEpisode) {
                state.startEpisode();
                currentEpisode = episodeNumber;
            }
            const event = createGameEvent(payload);
            const errors = event.validate(state);
            if (errors.length > 0) return { state, eventResults, errors };
            eventResults.push({ episodeNumber, event, outcomes: event.apply(state) });
        }
        return { state, eventResults, errors: [] };
    }
}
