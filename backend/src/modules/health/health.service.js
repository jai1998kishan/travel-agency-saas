import { AppError } from '../../errors/AppError.js'
import { ERROR_CODES } from '../../errors/errorCodes.js'

/** Returns the process liveness payload without depending on external services. */
export function getLiveness() {
  return { status: 'ok', service: 'api' }
}

/** Verifies PostgreSQL connectivity and reports dependency failures safely. */
export async function getReadiness(database) {
  try {
    await database.$queryRaw`SELECT 1`
  } catch (cause) {
    throw new AppError('Database is not ready', {
      code: ERROR_CODES.DATABASE_UNAVAILABLE,
      statusCode: 503,
      cause,
    })
  }
  return { status: 'ok', database: 'ready' }
}
