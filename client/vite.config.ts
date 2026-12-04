import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => ({
  envDir: mode === 'test' || mode === 'e2e' ? false : undefined,
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: mode === 'e2e' ? 5174 : 5173,
    strictPort: true,
    proxy: { '/api': mode === 'e2e' ? 'http://127.0.0.1:3100' : 'http://127.0.0.1:3000' },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
}));
