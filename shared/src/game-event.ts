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

// Those that can happen at Tribal Council, where they're part of its event instead of their own
const tribalAdvantageSchema = z.discriminatedUnion('action', [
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
]);

const advantageSchema = z.discriminatedUnion('action', [
    z.object({
        eventType: z.literal('advantage'),
        action: z.literal('found'),
        castawayId: id,
        // Reuses the ID when an advantage that was already played or expired is found again, such as a re-hidden idol
        advantage: z.object({ id: advantageId, name: z.string().trim().min(1) }),
    }),
    tribalAdvantageSchema,
    z.object({
        eventType: z.literal('advantage'),
        action: z.literal('expired'),
        castawayId: id,
        advantageId,
    }),
]);

const tribalCouncilFields = {
    eventType: z.literal('tribalCouncil'),
    tribeId: id,
    eliminatedId: id,
    joinsJury: z.boolean(),
    // In the order they happened, because one can depend on another, such as playing an idol just stolen
    advantageEvents: z.array(tribalAdvantageSchema),
    // Doesn't play the idol or win the immunity. Those are an advantage event and a challenge.
    safe: z.array(z.object({ castawayId: id, reason: z.literal(['immunity', 'idol']) })),
};

const tribalCouncilSchema = z.discriminatedUnion('result', [
    z.object({
        ...tribalCouncilFields,
        // consensus: a deadlocked revote, settled by everyone agreeing on who goes home
        result: z.literal(['voted', 'consensus']),
        // Only the final round. Anyone at Tribal who isn't a voter here had no vote.
        votes: z.array(z.object({ voterId: id, targetId: id })),
    }),
    // No votes, because none of them count
    z.object({
        ...tribalCouncilFields,
        result: z.literal('rocks'),
    }),
]);

export const gameEventSchema = z.discriminatedUnion('eventType', [
    tribeChangeSchema, momentSchema, challengeSchema, advantageSchema, tribalCouncilSchema,
]);
export type GameEventPayload = z.infer<typeof gameEventSchema>;