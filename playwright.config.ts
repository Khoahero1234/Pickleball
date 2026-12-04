import { defineConfig } from '@playwright/test';

const databaseUrl = process.env.PICKLEBALL_TEST_DATABASE_URL;
if (!databaseUrl?.startsWith('file:') || process.env.DATABASE_URL !== databaseUrl) {
  throw new Error('Run npm run test:e2e to provision the disposable E2E database.');
}

const clientPort = 5174;
const apiPort = 3100;

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: { baseURL: `http://127.0.0.1:${clientPort}`, browserName: 'chromium' },
  webServer: [
    {
      command: 'npm run dev:e2e -w server',
      port: apiPort,
      env: {
        PORT: String(apiPort),
        NODE_ENV: 'test',
        DATABASE_URL: databaseUrl,
        PICKLEBALL_TEST_DATABASE_URL: databaseUrl,
      },
      reuseExistingServer: false,
    },
    {
      command: 'npm run dev -w client -- --mode e2e',
      port: clientPort,
      reuseExistingServer: false,
    },
  ],
});
