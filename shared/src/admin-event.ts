import { z } from 'zod';
import { gameEventSchema } from 'shared/game-event';

export const newEventSchema = z.object({
    // Where to insert it among the episode's events: 0 is first, and the number of events is last
    position: z.int().nonnegative(),
    event: gameEventSchema,
});
export type NewEventRequest = z.infer<typeof newEventSchema>;

export interface ValidateEventResponse {
    /** Empty when the event can be added. */
    errors: string[];
    /** The saved event that adding this one would break. Null when there are no errors or they're about the new event. */
    brokenEvent: { id: number; episodeNumber: number } | null;
}
