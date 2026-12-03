import { execSync } from 'node:child_process'
import { rmSync } from 'node:fs'
import { TEST_DB_PATH, TEST_DB_URL } from './testDb.js'

export default function setup() {
  rmSync(TEST_DB_PATH, { force: true })
  rmSync(`${TEST_DB_PATH}-journal`, { force: true })
  execSync('npx prisma migrate deploy --config prisma7.config.ts', {
    stdio: 'inherit',
    env: { ...process.env, DATABASE_URL: TEST_DB_URL },
  })
}