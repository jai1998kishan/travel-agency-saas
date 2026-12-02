import { AppError } from '../errors/AppError.js'
import { ERROR_CODES } from '../errors/errorCodes.js'

export function errorHandler(error, request, response, _next) {
  void _next
  let normalizedError
  if (error instanceof AppError) {
    normalizedError = error
  } else if (error?.type === 'entity.parse.failed') {
    normalizedError = new AppError('Malformed JSON request', {
      code: ERROR_CODES.INVALID_REQUEST,
      statusCode: 400,
    })
  } else if (error?.type === 'entity.too.large') {
    normalizedError = new AppError('Request payload is too large', {
      code: ERROR_CODES.PAYLOAD_TOO_LARGE,
      statusCode: 413,
    })
  } else {
    normalizedError = new AppError('An unexpected error occurred', {
      code: ERROR_CODES.INTERNAL_ERROR,
      statusCode: 500,
    })
  }

  request.log?.error(
    {
      requestId: request.id,
      route: request.logRoute || '<unmatched>',
      errorCode: normalizedError.code ?? ERROR_CODES.INTERNAL_ERROR,
      errorName: error?.name ?? 'Error',
      statusCode: normalizedError.statusCode,
    },
    'Request failed'
  )

  response.status(normalizedError.statusCode).json({
    success: false,
    error: {
      code: normalizedError.code ?? ERROR_CODES.INTERNAL_ERROR,
      message:
        normalizedError.statusCode >= 500
          ? 'An unexpected error occurred'
          : normalizedError.message,
    },
    requestId: request.id,
  })
}
