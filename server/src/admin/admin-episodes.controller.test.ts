import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { AppModule } from '../app.module.js';

let app: INestApplication;

beforeAll(async () => {
  const testingModule = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = testingModule.createNestApplication();
  await app.listen(0);
});

afterAll(() => app.close());

async function validateEvent(body: unknown) {
  return fetch(`${await app.getUrl()}/admin/episodes/1/events/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

test('validating an event responds with 200', async () => {
  const event = { eventType: 'tribeChange', tribeChangeType: 'merge', tribeId: 1 };
  const response = await validateEvent({ position: 0, event });
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ errors: [], brokenEvent: null });
});

test('validating a malformed event responds with 400', async () => {
  const response = await validateEvent({ position: 0, event: { eventType: 'tribeChange' } });
  expect(response.status).toBe(400);
});
