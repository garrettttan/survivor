import { integer, numeric, pgTable, primaryKey, text, unique } from 'drizzle-orm/pg-core';
import type { ScoredOutcomeType } from '../domain/outcome-types.js';

export const seasons = pgTable('seasons', {
    number: integer().primaryKey(),
    // Goes up on every save, so a form loaded before someone else's save can be rejected
    revision: integer().notNull().default(0),
});

export const scoringRules = pgTable(
    'scoring_rules',
    {
        seasonNumber: integer('season_number').references(() => seasons.number).notNull(),
        outcomeType: text('outcome_type').$type<ScoredOutcomeType>().notNull(),
        points: numeric({ mode: 'number' }).notNull(),
    },
    table => [primaryKey({ columns: [table.seasonNumber, table.outcomeType] })],
);

export const castaways = pgTable(
    'castaways',
    {
        id: integer().primaryKey().generatedAlwaysAsIdentity(),
        seasonNumber: integer('season_number').references(() => seasons.number).notNull(),
        firstName: text('first_name').notNull(),
        lastName: text('last_name').notNull(),
        nickname: text(),
    },
    // Lets other tables' foreign keys check that a castaway is from the same season
    table => [unique().on(table.seasonNumber, table.id)],
);
