import { Module } from '@nestjs/common';
import { attachDatabasePool } from '@vercel/functions';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.js';

// Nest normally injects by class, but Drizzle's database is only a type, so it needs a token
export const DB = Symbol('DB');
export type Db = NodePgDatabase<typeof schema>;

@Module({
  providers: [
    {
      provide: DB,
      useFactory: (): Db => {
        const pool = new Pool({ connectionString: process.env.DATABASE_URL });
        // Closes idle connections before Vercel suspends the function, so they don't leak
        attachDatabasePool(pool);
        return drizzle({ client: pool, schema });
      },
    },
  ],
  exports: [DB],
})
export class DbModule {}
