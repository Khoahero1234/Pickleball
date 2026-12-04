import { z } from 'zod';

export const joinRequestInput = z.strictObject({
  playerName: z.string('Enter a player name.').trim().min(1, 'Enter a player name.'),
});
