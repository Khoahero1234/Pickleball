import { z } from 'zod';

const maxPrismaInt = 2_147_483_647;

export const playSessionId = z
  .string()
  .regex(/^[1-9][0-9]*$/, 'Session ID must be a positive integer.')
  .transform(Number)
  .pipe(z.int().max(maxPrismaInt, 'Session ID is out of range.'));

export const playSessionInput = z.strictObject({
  venueOrArea: z.string().trim().min(1, 'Enter a venue or area.'),
  date: z.iso.date('Enter a valid date in YYYY-MM-DD format.'),
  time: z.iso.time({ precision: -1, error: 'Enter a valid time in HH:mm format.' }),
  openSpots: z.int('Open spots must be a whole number.')
    .min(0, 'Open spots cannot be negative.')
    .max(maxPrismaInt, 'Open spots exceed the supported range.'),
});
