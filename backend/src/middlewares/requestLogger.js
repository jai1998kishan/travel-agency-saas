import { randomUUID } from 'node:crypto'
import pinoHttp from 'pino-http'
import { REQUEST_ID_HEADER } from '../config/constants.js'

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export function createRequestLogger(logger) {
  const safeRoute = (request) => request.logRoute || '<unmatched>'
  return pinoHttp({
    logger,
    genReqId(request, response) {
      const incomingId = request.headers[REQUEST_ID_HEADER]
      const requestId =
        typeof incomingId === 'string' && uuidPattern.test(incomingId) ? incomingId : randomUUID()
      response.setHeader(REQUEST_ID_HEADER, requestId)
      return requestId
    },
    customLogLevel(_request, response, error) {
      if (error) return 'error'
      if (response.statusCode >= 400) return 'warn'
      return 'info'
    },
    serializers: {
      req(request) {
        return {
          id: request.id,
          method: request.method,
        }
      },
      res(response) {
        return { statusCode: response.statusCode }
      },
      err(error) {
        return { type: error?.name ?? 'Error' }
      },
    },
    customSuccessObject(request, _response, logObject) {
      return { ...logObject, route: safeRoute(request) }
    },
    customErrorObject(request, _response, _error, logObject) {
      return { ...logObject, route: safeRoute(request) }
    },
  })
}
