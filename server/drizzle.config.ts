import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
  // Migrations need the direct connection, not the pooled one
  dbCredentials: { url: process.env.DATABASE_URL_UNPOOLED! },
});
