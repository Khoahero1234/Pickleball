import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { app } from '../app.js';
import { db } from '../db.js';

const path = '/api/play-sessions';
const session = { venueOrArea: 'Son Tra', date: '2027-01-15', time: '18:30', openSpots: 3 };

beforeEach(async () => {
  await db.playSession.deleteMany();
});

afterAll(async () => {
  await db.$disconnect();
});

describe('play sessions API', () => {
  it('lists an empty database', async () => {
    await request(app).get(path).expect(200, []);
  });

  it('creates a session and retrieves it by ID', async () => {
    const created = await request(app).post(path).send(session).expect(201);
    expect(created.body).toEqual({ ...session, id: expect.any(Number) });

    await request(app).get(`${path}/${created.body.id}`).expect(200, created.body);
  });

  it('rejects a nonnumeric open-spot count', async () => {
    await request(app).post(path).send({ ...session, openSpots: 'three' }).expect(400, {
      error: 'Open spots must be a whole number.',
    });
    await request(app).get(path).expect(200, []);
  });

  it('persists a time update and preserves the other session fields', async () => {
    const saved = await db.playSession.create({ data: session });
    const sessionPath = `${path}/${saved.id}`;
    const update = { ...session, time: '19:30' };
    const expected = { ...update, id: saved.id };

    await request(app).put(sessionPath).send(update).expect(200, expected);
    await request(app).get(sessionPath).expect(200, expected);
  });

  it('returns 404 when fetching a deleted session', async () => {
    const saved = await db.playSession.create({ data: session });
    const sessionPath = `${path}/${saved.id}`;

    await request(app).delete(sessionPath).expect(204);
    await request(app).get(sessionPath).expect(404, { error: 'Play session not found.' });
  });
});

describe('join requests API', () => {
  it('records a request for the selected session without reducing open spots', async () => {
    const other = await db.playSession.create({ data: { ...session, venueOrArea: 'Hai Chau' } });
    const target = await db.playSession.create({ data: session });
    const playerName = 'Linh Nguyen';

    const created = await request(app)
      .post(`${path}/${target.id}/join-requests`)
      .send({ playerName })
      .expect(201);

    expect(created.body).toEqual({ id: expect.any(Number), playSessionId: target.id, playerName });
    expect(await db.joinRequest.findMany()).toEqual([created.body]);
    await request(app).get(`${path}/${target.id}`).expect(200, target);
    await request(app).get(`${path}/${other.id}`).expect(200, other);
  });

  it('rejects a whitespace-only player name without saving a request', async () => {
    const target = await db.playSession.create({ data: session });

    await request(app)
      .post(`${path}/${target.id}/join-requests`)
      .send({ playerName: ' \t ' })
      .expect(400, { error: 'Enter a player name.' });

    expect(await db.joinRequest.count()).toBe(0);
  });

  it('rejects a request for an unknown session without saving it', async () => {
    const existing = await db.playSession.create({ data: session });

    await request(app)
      .post(`${path}/${existing.id + 1}/join-requests`)
      .send({ playerName: 'Linh Nguyen' })
      .expect(404, { error: 'Play session not found.' });

    expect(await db.joinRequest.count()).toBe(0);
  });

  it('rejects a request for a full session without saving it', async () => {
    const target = await db.playSession.create({ data: { ...session, openSpots: 0 } });

    await request(app)
      .post(`${path}/${target.id}/join-requests`)
      .send({ playerName: 'Linh Nguyen' })
      .expect(409, { error: 'This session is full.' });

    expect(await db.joinRequest.count()).toBe(0);
  });
});
