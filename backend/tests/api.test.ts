import { DateTime } from 'luxon';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { env } from '../src/config/env.js';

const app = createApp();
const ZONE = 'Asia/Kolkata';
const inDays = (days: number) => DateTime.now().setZone(ZONE).plus({ days }).toISODate()!;
const DATE = inDays(7);

beforeAll(() => connectDatabase(env.MONGODB_URI));
afterAll(() => disconnectDatabase());
beforeEach(async () => {
  await Promise.all(Object.values(mongoose.connection.collections).map((c) => c.deleteMany({})));
});

const credentials = { email: 'riya@example.com', password: 'correct-horse' };
const profile = { ...credentials, name: 'Riya Shah', timezone: ZONE };

async function newHost() {
  const agent = request.agent(app);
  await agent.post('/api/auth/register').send(profile).expect(201);
  await agent.post('/api/auth/login').send(credentials).expect(200);
  return agent;
}
type Host = Awaited<ReturnType<typeof newHost>>;

const save = (host: Host, startTime: string, endTime: string, date = DATE) =>
  host.post('/api/availability').send({ date, startTime, endTime });

const newLink = async (host: Host): Promise<string> =>
  (await host.post('/api/links').expect(201)).body.link.slug;

const book = (slug: string, time: string, extra: object = {}) =>
  request(app)
    .post(`/api/public/links/${slug}/bookings`)
    .send({ date: DATE, time, name: 'Kabir', email: 'kabir@example.com', ...extra });

const freeTimes = async (slug: string, date = DATE): Promise<string[]> => {
  const res = await request(app).get(`/api/public/links/${slug}/slots`).query({ date }).expect(200);
  return res.body.slots.map((s: { time: string }) => s.time);
};

describe('auth', () => {
  it('requires login after registration', async () => {
    const agent = request.agent(app);
    const response = await agent.post('/api/auth/register').send(profile).expect(201);
    expect(response.headers['set-cookie']).toBeUndefined();
    await agent.get('/api/auth/me').expect(401);
    await agent.post('/api/links').expect(401);
  });

  it('allows a fresh login after logout', async () => {
    const host = await newHost();
    const me = await host.get('/api/auth/me').expect(200);
    expect(me.body.user).toMatchObject({ email: 'riya@example.com', timezone: ZONE });
    expect(JSON.stringify(me.body)).not.toContain('passwordHash');

    await host.post('/api/auth/logout').expect(204);
    await host.get('/api/auth/me').expect(401);
    await host.post('/api/auth/login').send({ ...credentials, email: credentials.email.toUpperCase() }).expect(200);
    await host.get('/api/auth/me').expect(200);
  });

  it('rejects a duplicate email, a wrong password and invalid fields', async () => {
    await newHost();
    await request(app).post('/api/auth/register').send(profile).expect(409);
    await request(app).post('/api/auth/login').send({ email: credentials.email, password: 'nope' }).expect(401);
    await request(app).post('/api/auth/login').send({ email: { $ne: null }, password: { $ne: null } }).expect(422);

    const bad = await request(app).post('/api/auth/register').send({ email: 'x', password: 'short' }).expect(422);
    expect(Object.keys(bad.body.error.fields).sort()).toEqual(['email', 'name', 'password', 'timezone']);
  });
});

describe('availability', () => {
  it('requires a session', async () => {
    await request(app).post('/api/availability').send({}).expect(401);
    await request(app).post('/api/links').expect(401);
  });

  it('accepts adjacent time ranges', async () => {
    const host = await newHost();
    const res = await save(host, '10:00', '12:00').expect(201);
    expect(res.body.availability).toMatchObject({ date: DATE, startTime: '10:00', endTime: '12:00' });
    await save(host, '12:00', '13:00').expect(201);
    await save(host, '09:00', '10:00').expect(201);
  });

  it('rejects overlaps', async () => {
    const host = await newHost();
    await save(host, '10:00', '12:00').expect(201);
    for (const [start, end] of [['10:00', '12:00'], ['11:30', '13:00'], ['09:00', '10:30'], ['09:00', '14:00'], ['10:30', '11:00']]) {
      const res = await save(host, start!, end!).expect(409);
      expect(res.body.error.code).toBe('AVAILABILITY_OVERLAP');
    }
  });

  it('deduplicates concurrent saves', async () => {
    const host = await newHost();
    const results = await Promise.all(Array.from({ length: 8 }, () => save(host, '10:00', '12:00')));
    expect(results.filter((r) => r.status === 201)).toHaveLength(1);
    expect(results.filter((r) => r.status === 409)).toHaveLength(7);
  });

  it('preserves concurrent saves for separate ranges', async () => {
    const host = await newHost();
    const hours = ['08', '09', '10', '11', '12', '13'];
    const results = await Promise.all(hours.map((h) => save(host, `${h}:00`, `${h}:30`)));
    expect(results.map((r) => r.status)).toEqual(hours.map(() => 201));
    expect(await freeTimes(await newLink(host))).toEqual(hours.map((h) => `${h}:00`));
  });

  it('rejects invalid input', async () => {
    const host = await newHost();
    await save(host, '12:00', '12:00').expect(422);
    await save(host, '12:00', '11:00').expect(422);
    await save(host, '10:15', '11:00').expect(422);
    await save(host, '10:00', '11:00', inDays(-1)).expect(422);
    await save(host, '10:00', '11:00', inDays(400)).expect(422);
    await save(host, '10:00', '11:00', '2027-02-30').expect(422);
  });
});

describe('booking links', () => {
  it('returns 404 for links that were never generated', async () => {
    for (const slug of ['AAAAAAAAAAAA', 'nope', '%24ne']) {
      await request(app).get(`/api/public/links/${slug}`).expect(404);
      await request(app).get(`/api/public/links/${slug}/slots`).query({ date: DATE }).expect(404);
      await book(slug, '10:00').expect(404);
    }
  });

  it('shows dates and slots without exposing the host email', async () => {
    const host = await newHost();
    await save(host, '10:00', '11:30').expect(201);
    const slug = await newLink(host);

    const page = await request(app).get(`/api/public/links/${slug}`).expect(200);
    expect(page.body).toEqual({ hostName: 'Riya Shah', timezone: ZONE, slotMinutes: 30, dates: [DATE] });
    expect(await freeTimes(slug)).toEqual(['10:00', '10:30', '11:00']);
    expect(await freeTimes(slug, inDays(8))).toEqual([]);
  });

  it('tracks booked slots per link', async () => {
    const host = await newHost();
    await save(host, '10:00', '11:30').expect(201);
    const [first, second] = [await newLink(host), await newLink(host)];

    await book(first, '10:30').expect(201);
    expect(await freeTimes(first)).toEqual(['10:00', '11:00']);
    expect(await freeTimes(second)).toEqual(['10:00', '10:30', '11:00']);

    expect((await book(first, '10:30').expect(409)).body.error.code).toBe('SLOT_TAKEN');
    await book(second, '10:30').expect(201);
  });

  it('allows only one concurrent booking per slot and link', async () => {
    const host = await newHost();
    await save(host, '10:00', '11:00').expect(201);
    const slug = await newLink(host);

    const results = await Promise.all(Array.from({ length: 20 }, () => book(slug, '10:00')));
    expect(results.filter((r) => r.status === 201)).toHaveLength(1);
    expect(results.filter((r) => r.status === 409)).toHaveLength(19);
  });

  it('drops a date once every slot is booked', async () => {
    const host = await newHost();
    await save(host, '10:00', '10:30').expect(201);
    const slug = await newLink(host);
    await book(slug, '10:00').expect(201);
    expect((await request(app).get(`/api/public/links/${slug}`)).body.dates).toEqual([]);
  });

  it('rejects times the host did not open, and invalid visitor details', async () => {
    const host = await newHost();
    await save(host, '10:00', '11:00').expect(201);
    const slug = await newLink(host);
    await book(slug, '11:00').expect(422);
    await book(slug, '10:15').expect(422);
    const res = await book(slug, '10:00', { name: ' ', email: 'x' }).expect(422);
    expect(Object.keys(res.body.error.fields).sort()).toEqual(['email', 'name']);
  });
});

describe('errors', () => {
  it('returns JSON for malformed requests and unknown routes', async () => {
    const bad = await request(app).post('/api/auth/login').type('json').send('{oops').expect(400);
    expect(bad.body.error.code).toBe('BAD_REQUEST');
    await request(app).get('/api/nope').expect(404);
  });
});
