import { integer, numeric, pgTable, primaryKey, text } from 'drizzle-orm/pg-core';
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
