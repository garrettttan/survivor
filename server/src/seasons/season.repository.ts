import { Inject, Injectable } from '@nestjs/common';
import { desc, eq } from 'drizzle-orm';
import { DB, type Db } from '../db/db.module.js';
import { scoringRules, seasons } from '../db/schema.js';
import type { ScoredOutcomeType } from '../domain/outcome-types.js';

@Injectable()
export class SeasonRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  /** Newest first. */
  findAll(): Promise<{ number: number }[]> {
    return this.db.select({ number: seasons.number }).from(seasons).orderBy(desc(seasons.number));
  }

  findScoringRules(seasonNumber: number): Promise<{ outcomeType: ScoredOutcomeType, points: number }[]> {
    return this.db
      .select({ outcomeType: scoringRules.outcomeType, points: scoringRules.points })
      .from(scoringRules)
      .where(eq(scoringRules.seasonNumber, seasonNumber));
  }
}
