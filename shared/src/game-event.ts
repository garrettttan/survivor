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

const challengeFields = {
    eventType: z.literal('challenge'),
    prize: z.literal(['immunity', 'reward', 'both']),
    satOutIds: z.array(id),
    // Only those the winners chose to bring, not the winners themselves
    broughtOnRewardIds: z.array(id),
};

const challengeSchema = z.discriminatedUnion('format', [
    z.object({
        ...challengeFields,
        format: z.literal('tribe'),
        firstTribeId: id,
        secondTribeId: id.optional(),
    }),
    z.object({
        ...challengeFields,
        format: z.literal('individual'),
        winnerId: id,
    }),
    // Teams that aren't tribes
    z.object({
        ...challengeFields,
        format: z.literal('teams'),
        // null: didn't place
        teams: z.array(z.object({ castawayIds: z.array(id).min(1), place: z.literal([1, 2]).nullable() })).min(2),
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
        advantage: z.object({ id: advantageId, name: z.string().trim().min(1) }),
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

export const gameEventSchema = z.discriminatedUnion('eventType', [
    tribeChangeSchema, momentSchema, challengeSchema, advantageSchema,
]);
export type GameEventPayload = z.infer<typeof gameEventSchema>;