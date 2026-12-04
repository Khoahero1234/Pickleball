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
});
