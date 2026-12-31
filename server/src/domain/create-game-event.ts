import type { GameEventPayload } from 'shared/game-event';
import { AdvantageEvent } from './events/advantage-event.js';
import { TribeChange } from './events/tribe-change.js';
import type { GameEvent } from './game-event.js';
import { Moment } from './events/moment.js';

export function createGameEvent(payload: GameEventPayload): GameEvent {
    switch (payload.eventType) {
        case 'tribeChange':
            return new TribeChange(payload);
        case 'moment':
            return new Moment(payload);
        case 'advantage':
            return new AdvantageEvent(payload);
    }
}
