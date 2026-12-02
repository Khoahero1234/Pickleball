import { Router } from 'express';
import { db } from '../db.js';
import { Prisma } from '../generated/prisma/client.js';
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
