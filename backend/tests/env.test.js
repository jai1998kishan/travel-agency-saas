import { describe, expect, it } from 'vitest'
import { validateEnv } from '../src/config/env.js'

const validEnvironment = {
  NODE_ENV: 'test',
  PORT: '3000',
  DATABASE_URL: 'postgresql://user:password@localhost:5434/travel_test',
}

describe('environment validation', () => {
  it('coerces valid environment values and applies defaults', () => {
    expect(validateEnv(validEnvironment)).toMatchObject({
      NODE_ENV: 'test',
      PORT: 3000,
      CORS_ORIGIN: 'http://localhost:5173',
    })
  })

  it('rejects missing database configuration and unsupported database protocols', () => {
    expect(() => validateEnv({ ...validEnvironment, DATABASE_URL: undefined })).toThrow()
    expect(() =>
      validateEnv({
        ...validEnvironment,
        DATABASE_URL: 'https://localhost/database',
      })
    ).toThrow()
    expect(() => validateEnv({ ...validEnvironment, PORT: '70000' })).toThrow()
  })
})
