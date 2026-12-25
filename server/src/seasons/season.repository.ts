import { Inject, Injectable } from '@nestjs/common';
import { desc, eq } from 'drizzle-orm';
import { DB, type Db } from '../db/db.module.js';
import { episodes, scoringRules, seasons } from '../db/schema.js';
import type { ScoredOutcomeType } from '../domain/outcome-types.js';

@Injectable()
export class SeasonRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  /** Newest first. */
  findAll(): Promise<{ number: number }[]> {
    return this.db.select({ number: seasons.number }).from(seasons).orderBy(desc(seasons.number));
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
}
