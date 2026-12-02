import { createDatabase } from './config/db.js'
import { validateEnv } from './config/env.js'
import { createLogger } from './logging/logger.js'
import { createApp } from './app.js'

const config = validateEnv(process.env)
const logger = createLogger({ environment: config.NODE_ENV })
const database = createDatabase(config.DATABASE_URL)
const app = createApp({
  database,
  logger,
  environment: config.NODE_ENV,
  corsOrigin: config.CORS_ORIGIN,
})

const server = app.listen(config.PORT, () => {
  logger.info({ port: config.PORT }, 'API server started')
})

let isShuttingDown = false

async function shutdown(signal) {
  if (isShuttingDown) return
  isShuttingDown = true
  logger.info({ signal }, 'API server shutting down')

  const forceExit = setTimeout(() => {
    logger.error('Graceful shutdown timed out')
    process.exit(1)
  }, 10_000)
  forceExit.unref()

  server.close(async (error) => {
    if (error) {
      logger.error({ errorName: error.name }, 'HTTP server failed to close')
      process.exitCode = 1
    }
    try {
      await database.$disconnect()
    } catch (disconnectError) {
      logger.error(
        {
          errorName: disconnectError.name,
        },
        'Database connection failed to close'
      )
      process.exitCode = 1
    } finally {
      clearTimeout(forceExit)
      logger.info('API server stopped')
    }
  })
}

process.on('SIGINT', () => void shutdown('SIGINT'))
process.on('SIGTERM', () => void shutdown('SIGTERM'))
