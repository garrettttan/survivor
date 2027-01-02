import type { GameEventPayload } from 'shared/game-event';
import { Challenge } from './events/challenge.js';
import { AdvantageEvent } from './events/advantage-event.js';
import { TribalCouncil } from './events/tribal-council.js';
import { TribeChange } from './events/tribe-change.js';
import type { GameEvent } from './game-event.js';
import { Moment } from './events/moment.js';

export function createGameEvent(payload: GameEventPayload): GameEvent {
    switch (payload.eventType) {
        case 'tribeChange':
            return new TribeChange(payload);
        case 'moment':
            return new Moment(payload);
        case 'challenge':
            return new Challenge(payload);
        case 'advantage':
            return new AdvantageEvent(payload);
        case 'tribalCouncil':
            return new TribalCouncil(payload);
    }
}
