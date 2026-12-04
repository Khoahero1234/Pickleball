import express, { type ErrorRequestHandler } from 'express';
import { playSessions } from './routes/playSessions.js';

export const app = express();
app.use(express.json());
app.use('/api/play-sessions', playSessions);

const handleError: ErrorRequestHandler = (error, _request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }
  if (error.status === 413) {
    response.status(400).json({ error: 'The request body is too large.' });
    return;
  }
  if (error.status >= 400 && error.status < 500) {
    response.status(400).json({ error: 'Invalid request. Send valid JSON and a valid session ID.' });
    return;
  }
  console.error(error);
  response.status(500).json({ error: 'Unable to complete the request.' });
};
app.use(handleError);
