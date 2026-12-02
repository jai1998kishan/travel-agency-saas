import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import swaggerUi from 'swagger-ui-express'
import { REQUEST_ID_HEADER } from './config/constants.js'
import { AppError } from './errors/AppError.js'
import { ERROR_CODES } from './errors/errorCodes.js'
import { createLogger } from './logging/logger.js'
import { errorHandler } from './middlewares/errorHandler.js'
import { createRequestLogger } from './middlewares/requestLogger.js'
import { openApiSpec } from './openapi/spec.js'
import { createHealthRoutes } from './modules/health/health.routes.js'

export function createApp({
  database,
  logger = createLogger({ environment: process.env.NODE_ENV ?? 'development' }),
  environment = process.env.NODE_ENV ?? 'development',
  corsOrigin = 'http://localhost:5173',
} = {}) {
  const app = express()
  app.disable('x-powered-by')
  app.use(createRequestLogger(logger))
  app.use(helmet({ contentSecurityPolicy: environment === 'development' ? false : undefined }))
  app.use(cors({ origin: corsOrigin, exposedHeaders: [REQUEST_ID_HEADER] }))
  app.use(express.json({ limit: '1mb' }))
  app.use((request, response, next) => {
    response.locals.requestId = request.id
    response.locals.database = database
    next()
  })

  app.use('/api/health', createHealthRoutes())
  if (environment === 'development') {
    app.use(
      '/api-docs',
      (request, _response, next) => {
        request.logRoute = '/api-docs'
        next()
      },
      swaggerUi.serve,
      swaggerUi.setup(openApiSpec)
    )
  }

  app.use((request, _response, next) => {
    next(
      new AppError(`Route ${request.method} ${request.path} was not found`, {
        code: ERROR_CODES.NOT_FOUND,
        statusCode: 404,
      })
    )
  })
  app.use(errorHandler)
  return app
}
