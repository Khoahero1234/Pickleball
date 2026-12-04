import { Router } from 'express';
import { db } from '../db.js';
import { Prisma, type JoinRequest } from '../generated/prisma/client.js';
import { joinRequestInput } from '../schemas/joinRequest.js';
import { playSessionId, playSessionInput } from '../schemas/playSession.js';

export const playSessions = Router();
const missingSession = { error: 'Play session not found.' };

playSessions.get('/', async (_request, response) => {
  response.json(await db.playSession.findMany({ orderBy: { id: 'asc' } }));
});

playSessions.get('/:id', async (_request, response) => {
  const session = await db.playSession.findUnique({ where: { id: response.locals.sessionId } });
  if (!session) {
    response.status(404).json(missingSession);
    return;
  }
  response.json(session);
});

playSessions.param('id', (_request, response, next, value) => {
  const id = playSessionId.safeParse(value);
  if (!id.success) {
    response.status(400).json({ error: id.error.issues[0].message });
    return;
  }
  response.locals.sessionId = id.data;
  next();
});

playSessions.post('/', async (request, response) => {
  const input = playSessionInput.safeParse(request.body);
  if (!input.success) {
    response.status(400).json({ error: input.error.issues[0].message });
    return;
  }
  const session = await db.playSession.create({ data: input.data });
  response.status(201).json(session);
});

playSessions.post('/:id/join-requests', async (request, response) => {
  const input = joinRequestInput.safeParse(request.body);
  if (!input.success) {
    response.status(400).json({ error: input.error.issues[0].message });
    return;
  }

  const sessionId: number = response.locals.sessionId;
  const result = await db.$transaction(async (tx) => {
    // Check availability in the same statement that inserts the request.
    const [created] = await tx.$queryRaw<JoinRequest[]>`
      INSERT INTO "JoinRequest" ("playSessionId", "playerName")
      SELECT "id", ${input.data.playerName}
      FROM "PlaySession"
      WHERE "id" = ${sessionId} AND "openSpots" > 0
      RETURNING "id", "playSessionId", "playerName"
    `;
    if (created) return { status: 201, body: created };

    const session = await tx.playSession.findUnique({ where: { id: sessionId }, select: { id: true } });
    return session
      ? { status: 409, body: { error: 'This session is full.' } }
      : { status: 404, body: missingSession };
  });
  response.status(result.status).json(result.body);
});

playSessions.put('/:id', async (request, response) => {
  const input = playSessionInput.safeParse(request.body);
  if (!input.success) {
    response.status(400).json({ error: input.error.issues[0].message });
    return;
  }
  const session = await db.playSession.update({
    where: { id: response.locals.sessionId },
    data: input.data,
  });
  response.json(session);
});

playSessions.delete('/:id', async (_request, response) => {
  await db.playSession.delete({ where: { id: response.locals.sessionId } });
  response.status(204).end();
});

playSessions.use(((error, _request, response, next) => {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
    response.status(404).json(missingSession);
    return;
  }
  next(error);
}) satisfies import('express').ErrorRequestHandler);
