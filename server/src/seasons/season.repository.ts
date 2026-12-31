import { Inject, Injectable } from '@nestjs/common';
import { and, desc, eq, gte, lt, max, sql } from 'drizzle-orm';
import { gameEventSchema, type GameEventPayload } from 'shared/game-event';
import type { Tribe } from 'shared/tribe';
import type { CastawayName } from '../castaways/castaway-short-names.js';
import { DB, type Db } from '../db/db.module.js';
import { castaways, episodes, gameEvents, rosters, scoringRules, seasons, teams, tribes } from '../db/schema.js';
import type { ScoredOutcomeType } from '../domain/outcome-types.js';

@Injectable()
export class SeasonRepository {
  constructor(@Inject(DB) private readonly db: Db) { }

  /** Newest first. */
  findAllSeasons(): Promise<{ number: number }[]> {
    return this.db.select({ number: seasons.number }).from(seasons).orderBy(desc(seasons.number));
  }

  async findLatestSeason(): Promise<number | null> {
    const [{ latest }] = await this.db.select({ latest: max(seasons.number) }).from(seasons);
    return latest;
  }

  /** Newest first. */
  findEpisodes(seasonNumber: number): Promise<{ id: number, number: number, title: string }[]> {
    return this.db
      .select({ id: episodes.id, number: episodes.number, title: episodes.title })
      .from(episodes)
      .where(eq(episodes.seasonNumber, seasonNumber))
      .orderBy(desc(episodes.number));
  }

  async findEpisode(
    id: number,
  ): Promise<{ id: number, seasonNumber: number, number: number, title: string, airDate: string } | undefined> {
    const [episode] = await this.db
      .select({
        id: episodes.id, seasonNumber: episodes.seasonNumber, number: episodes.number, title: episodes.title,
        airDate: episodes.airDate,
      })
      .from(episodes)
      .where(eq(episodes.id, id));
    return episode;
  }

  findScoringRules(seasonNumber: number): Promise<{ outcomeType: ScoredOutcomeType, points: number }[]> {
    return this.db
      .select({ outcomeType: scoringRules.outcomeType, points: scoringRules.points })
      .from(scoringRules)
      .where(eq(scoringRules.seasonNumber, seasonNumber));
  }

  findTribes(seasonNumber: number): Promise<Tribe[]> {
    return this.db
      .select({ id: tribes.id, name: tribes.name, color: tribes.color })
      .from(tribes)
      .where(eq(tribes.seasonNumber, seasonNumber));
  }

  findCastaways(seasonNumber: number): Promise<CastawayName[]> {
    return this.db
      .select({
        id: castaways.id,
        firstName: castaways.firstName,
        lastName: castaways.lastName,
        nickname: castaways.nickname,
      })
      .from(castaways)
      .where(eq(castaways.seasonNumber, seasonNumber));
  }

  /** By name. */
  async findTeams(seasonNumber: number): Promise<{ id: number, name: string, castawayIds: number[] }[]> {
    const [teamRows, rosterRows] = await Promise.all([
      this.db
        .select({ id: teams.id, name: teams.name })
        .from(teams)
        .where(eq(teams.seasonNumber, seasonNumber))
        .orderBy(teams.name),
      this.db
        .select({ teamId: rosters.teamId, castawayId: rosters.castawayId })
        .from(rosters)
        .where(eq(rosters.seasonNumber, seasonNumber)),
    ]);
    return teamRows.map(team => ({
      ...team,
      castawayIds: rosterRows.filter(({ teamId }) => teamId === team.id).map(({ castawayId }) => castawayId),
    }));
  }

  /** In replay order. */
  async findGameEvents(
    seasonNumber: number,
  ): Promise<{ id: number, episodeId: number, episodeNumber: number, payload: GameEventPayload }[]> {
    const rows = await this.db
      .select({
        id: gameEvents.id,
        episodeId: gameEvents.episodeId,
        episodeNumber: episodes.number,
        payload: gameEvents.payload,
      })
      .from(gameEvents)
      .innerJoin(episodes, eq(episodes.id, gameEvents.episodeId))
      .where(eq(episodes.seasonNumber, seasonNumber))
      .orderBy(episodes.number, gameEvents.position);

    return rows.map(row => {
      // The column's type is only a compile-time claim: SQL edits and older rows may not match the schema
      const result = gameEventSchema.safeParse(row.payload);
      if (!result.success) {
        throw new Error(`Game event ${row.id} has an invalid payload`, { cause: result.error });
      }
      return { ...row, payload: result.data };
    });
  }

  /** Events at or after `position` move down one. */
  async insertGameEvent(episodeId: number, position: number, payload: GameEventPayload): Promise<void> {
    await this.db.transaction(async tx => {
      // Postgres checks uniqueness row by row, so moving straight to the new positions could collide partway.
      // Going through negative ones avoids that: 0 -> -1 -> 1, 1 -> -2 -> 2.
      await tx
        .update(gameEvents)
        .set({ position: sql`-${gameEvents.position} - 1` })
        .where(and(eq(gameEvents.episodeId, episodeId), gte(gameEvents.position, position)));
      await tx
        .update(gameEvents)
        .set({ position: sql`-${gameEvents.position}` })
        .where(and(eq(gameEvents.episodeId, episodeId), lt(gameEvents.position, 0)));
      await tx.insert(gameEvents).values({ episodeId, position, payload });
    });
  }
}
