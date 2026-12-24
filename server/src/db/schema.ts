import { integer, pgTable } from 'drizzle-orm/pg-core';

export const seasons = pgTable('seasons', {
    number: integer().primaryKey(),
    // Goes up on every save, so a form loaded before someone else's save can be rejected
    revision: integer().notNull().default(0),
});