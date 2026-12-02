import { loadEnvFile } from 'node:process';

if (!process.env.DATABASE_URL) {
  try {
    loadEnvFile(new URL('../../.env', import.meta.url));
  } catch (error) {
    if (!(error instanceof Error) || !('code' in error) || error.code !== 'ENOENT') {
      throw error;
    }
  }
}

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error('Set DATABASE_URL in the environment or copy .env.example to .env at the repository root.');
}

export const databaseUrl = url;
