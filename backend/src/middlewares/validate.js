import { AppError } from '../errors/AppError.js'
import { ERROR_CODES } from '../errors/errorCodes.js'

export function validateRequest(schema) {
  return (request, _response, next) => {
    const result = schema.safeParse({
      body: request.body,
      params: request.params,
      query: request.query,
    })
    if (!result.success) {
      next(
        new AppError('Request validation failed', {
          code: ERROR_CODES.INVALID_REQUEST,
          statusCode: 400,
        })
      )
      return
    }
    request.validated = result.data
    next()
  }
}
