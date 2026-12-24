import { Inject, Injectable } from '@nestjs/common';
import { desc } from 'drizzle-orm';
import { DB, type Db } from '../db/db.module.js';
import { seasons } from '../db/schema.js';

@Injectable()
export class SeasonRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  /** Newest first. */
  findAll(): Promise<{ number: number }[]> {
    return this.db.select({ number: seasons.number }).from(seasons).orderBy(desc(seasons.number));
  }
}
