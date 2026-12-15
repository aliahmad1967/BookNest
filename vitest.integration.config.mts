import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

/**
 * Database-backed tests run separately from the fast unit suite because they
 * migrate and seed a throwaway SQLite file. Run with `npm run test:db`.
 */
export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // The `server-only` package throws outside Next's react-server condition;
      // these tests intentionally import server modules directly.
      'server-only': fileURLToPath(
        new URL('./tests/integration/stubs/server-only.ts', import.meta.url),
      ),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/integration/**/*.test.ts'],
    globalSetup: ['./tests/integration/global-setup.ts'],
    env: {
      DATABASE_URL: 'file:./test.db',
    },
    restoreMocks: true,
    testTimeout: 30_000,
    hookTimeout: 120_000,
  },
});
