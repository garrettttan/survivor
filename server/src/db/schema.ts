import { date, foreignKey, integer, jsonb, numeric, pgTable, primaryKey, text, unique } from 'drizzle-orm/pg-core';
import type { GameEventPayload } from 'shared/game-event';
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

export const teams = pgTable(
    'teams',
    {
        id: integer().primaryKey().generatedAlwaysAsIdentity(),
        seasonNumber: integer('season_number').references(() => seasons.number).notNull(),
        name: text().notNull(),
        winnerPickId: integer('winner_pick_id'),
    },
    table => [
        unique().on(table.seasonNumber, table.name),
        // Lets rosters' foreign key check that a team is from the same season
        unique().on(table.seasonNumber, table.id),
        // Includes the season so a team can't pick a winner from another one
        foreignKey({
            // Drizzle's default name is one character over Postgres's 63-character limit
            name: 'teams_winner_pick_fk',
            columns: [table.seasonNumber, table.winnerPickId],
            foreignColumns: [castaways.seasonNumber, castaways.id],
        }),
    ],
);

export const rosters = pgTable(
    'rosters',
    {
        seasonNumber: integer('season_number').notNull(),
        teamId: integer('team_id').notNull(),
        castawayId: integer('castaway_id').notNull(),
    },
    table => [
        primaryKey({ columns: [table.teamId, table.castawayId] }),
        foreignKey({
            columns: [table.seasonNumber, table.teamId],
            foreignColumns: [teams.seasonNumber, teams.id],
        }),
        foreignKey({
            columns: [table.seasonNumber, table.castawayId],
            foreignColumns: [castaways.seasonNumber, castaways.id],
        }),
    ],
);

export const tribes = pgTable(
    'tribes',
    {
        id: integer().primaryKey().generatedAlwaysAsIdentity(),
        seasonNumber: integer('season_number').references(() => seasons.number).notNull(),
        name: text().notNull(),
        color: text().notNull(),
    },
    table => [unique().on(table.seasonNumber, table.name)],
);

export const episodes = pgTable(
    'episodes',
    {
        id: integer().primaryKey().generatedAlwaysAsIdentity(),
        seasonNumber: integer('season_number').references(() => seasons.number).notNull(),
        number: integer().notNull(),
        title: text().notNull(),
        airDate: date('air_date', { mode: 'string' }).notNull(),
    },
    table => [unique().on(table.seasonNumber, table.number)],
);

export const gameEvents = pgTable(
    'game_events',
    {
        id: integer().primaryKey().generatedAlwaysAsIdentity(),
        episodeId: integer('episode_id').references(() => episodes.id, { onDelete: 'cascade' }).notNull(),
        // Order within the episode: 0 is first
        position: integer().notNull(),
        // Postgres can't check the IDs in here, so replaying the season has to
        payload: jsonb().$type<GameEventPayload>().notNull(),
    },
    table => [unique().on(table.episodeId, table.position)],
);
