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

const momentSchema = z.discriminatedUnion('momentType', [
    z.object({
        eventType: z.literal('moment'),
        momentType: z.literal('cried'),
        castawayId: id,
    }),
    z.object({
        eventType: z.literal('moment'),
        momentType: z.literal('iconic'),
        castawayId: id,
        details: z.string().trim().min(1),
    }),
]);

// Advantages have no table. The event that finds one gives it an ID, and later events refer to it by that.
const advantageId = z.uuid();

const advantageSchema = z.discriminatedUnion('action', [
    z.object({
        eventType: z.literal('advantage'),
        action: z.literal('found'),
        castawayId: id,
        // Reuses the ID when an advantage that was already played or expired is found again, such as a re-hidden idol
        advantage: z.object({
            id: advantageId,
            name: z.string().trim().min(1),
            kind: z.literal(['idol', 'extraVote', 'voteSteal', 'voteBlock', 'other']),
        }),
    }),
    z.object({
        eventType: z.literal('advantage'),
        action: z.literal('gave'),
        castawayId: id,
        advantageId,
        recipientId: id,
    }),
    z.object({
        eventType: z.literal('advantage'),
        action: z.literal('stole'),
        castawayId: id,
        advantageId,
        stolenFromId: id,
    }),
    z.object({
        eventType: z.literal('advantage'),
        action: z.literal('played'),
        castawayId: id,
        advantageId,
        // null: played for themselves
        targetId: id.nullable(),
        result: z.literal(['successful', 'neutral', 'wasted']),
    }),
    z.object({
        eventType: z.literal('advantage'),
        action: z.literal('expired'),
        castawayId: id,
        advantageId,
    }),
]);

export const gameEventSchema = z.discriminatedUnion('eventType', [tribeChangeSchema, momentSchema, advantageSchema]);
export type GameEventPayload = z.infer<typeof gameEventSchema>;