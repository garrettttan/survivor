import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { AppModule } from '../app.module.js';

let app: INestApplication;

beforeAll(async () => {
  const testingModule = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = testingModule.createNestApplication();
  // Port 0 picks any free port
  await app.listen(0);
});

afterAll(() => app.close());

test('GET /health responds with 200', async () => {
  // No /api here: main.ts adds that prefix, and tests don't run main.ts
  const response = await fetch(`${await app.getUrl()}/health`);
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ 'status': 'ok' });
});
