import { afterAll, describe, expect, it } from 'vitest'

const databaseUrl = process.env.TEST_DATABASE_URL
let database
if (databaseUrl) {
  const { createDatabase } = await import('../src/config/db.js')
  database = createDatabase(databaseUrl)
}

describe.skipIf(!database)('PostgreSQL integration', () => {
  afterAll(async () => {
    await database.$disconnect()
  })

  it('connects to the dedicated test database', async () => {
    const result = await database.$queryRaw`SELECT current_database() AS name`
    expect(result[0].name).toBe('travel_agency_test')
  })
})
