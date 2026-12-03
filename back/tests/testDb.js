import { resolve } from 'node:path'

export const TEST_DB_PATH = resolve('test.db')
export const TEST_DB_URL = `file:${TEST_DB_PATH.replace(/\\/g, '/')}`