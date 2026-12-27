import { Inject, Injectable } from '@nestjs/common';
import { desc, eq, max } from 'drizzle-orm';
import type { CastawaySimple } from 'shared/castaway';
import type { Tribe } from 'shared/tribe';
import { DB, type Db } from '../db/db.module.js';
import { castaways, episodes, scoringRules, seasons, tribes } from '../db/schema.js';
import type { ScoredOutcomeType } from '../domain/outcome-types.js';

@Injectable()
export class SeasonRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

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

  async findEpisode(id: number): Promise<{ id: number, number: number, title: string, airDate: string } | undefined> {
    const [episode] = await this.db
      .select({ id: episodes.id, number: episodes.number, title: episodes.title, airDate: episodes.airDate })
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

  findCastaways(seasonNumber: number): Promise<CastawaySimple[]> {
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
}
