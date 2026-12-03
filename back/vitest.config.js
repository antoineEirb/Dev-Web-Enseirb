import { defineConfig } from 'vitest/config'
import { TEST_DB_URL } from './tests/testDb'

export default defineConfig({
  test: {
    environment: 'node',
    globalSetup: ['./tests/globalSetup.js'],
    fileParallelism: false, // une seule base SQLite partagée
    env: {
      DATABASE_URL: TEST_DB_URL,
      JWT_SECRET: 'test-secret',
      JWT_REFRESH_SECRET: 'test-refresh-secret',
      TMDB_API_KEY: 'fake',
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.js'],
      exclude: ['src/index.js', 'src/db.js', 'src/generated/**'],
      thresholds: { lines: 50, statements: 50, functions: 50, branches: 50 },
    },
  },
})