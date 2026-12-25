import { z } from 'zod';

const id = z.int().positive();

const tribeChangeSchema = z.discriminatedUnion('tribeChangeType', [
    z.object({
        eventType: z.literal('tribeChange'),
        tribeChangeType: z.literal(['start', 'swap']),
        // null: not on a tribe
        placements: z.array(z.object({ castawayId: id, tribeId: id.nullable() })).min(1),
    }),
    z.object({
        eventType: z.literal('tribeChange'),
        tribeChangeType: z.literal('move'),
        castawayId: id,
        tribeId: id,
    }),
    z.object({
        eventType: z.literal('tribeChange'),
        tribeChangeType: z.literal('merge'),
        tribeId: id,
    }),
]);

export const gameEventSchema = z.discriminatedUnion('eventType', [tribeChangeSchema]);
export type GameEventPayload = z.infer<typeof gameEventSchema>;