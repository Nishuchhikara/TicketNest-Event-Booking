import os from 'os';
import path from 'path';
import fs from 'fs';
import request from 'supertest';
import { createApp } from '../src/app';
import { openDatabase } from '../src/db';

export const ADMIN_EMAIL = 'admin@test.com';

/** Builds an app backed by a fresh on-disk SQLite file (not in-memory). */
export function setup() {
  const file = path.join(os.tmpdir(), `tickets-${Date.now()}-${Math.random()}.db`);
  const db = openDatabase(file);
  const app = createApp({ db, jwtSecret: 'test-secret', adminEmails: [ADMIN_EMAIL] });
  const cleanup = () => { db.close(); fs.rmSync(file, { force: true }); };
  return { app, db, cleanup };
}

export async function registerAndLogin(app: any, email: string, password = 'password123') {
  await request(app).post('/api/auth/register').send({ name: 'Test', email, password });
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return res.body.token as string;
}

export const future = (days = 7) => new Date(Date.now() + days * 86400000).toISOString();
export const past = (days = 1) => new Date(Date.now() - days * 86400000).toISOString();

export function eventPayload(overrides: Record<string, unknown> = {}) {
  return {
    code: 'EVT-1', name: 'Rock Night', venue: 'Main Arena', category: 'concert',
    dateTime: future(), price: 500, seatsAvailable: 10, ...overrides,
  };
}

export async function createEvent(app: any, adminToken: string, overrides = {}) {
  const res = await request(app).post('/api/events')
    .set('Authorization', `Bearer ${adminToken}`).send(eventPayload(overrides));
  return res;
}
