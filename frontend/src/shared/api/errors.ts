import axios from 'axios'

export type NormalizedApiError = {
  code: string
  message: string
  requestId?: string
  status?: number
}

type ErrorResponseBody = {
  error?: {
    code?: unknown
    message?: unknown
  }
  requestId?: unknown
}

export function normalizeApiError(error: unknown): NormalizedApiError {
  if (!axios.isAxiosError<ErrorResponseBody>(error)) {
    return { code: 'UNKNOWN_ERROR', message: 'An unexpected error occurred' }
  }
  const axiosError = error
  const body = axiosError.response?.data
  const responseError = body?.error
  const requestId = typeof body?.requestId === 'string' ? body.requestId : undefined

  return {
    code: typeof responseError?.code === 'string' ? responseError.code : 'NETWORK_ERROR',
    message:
      typeof responseError?.message === 'string'
        ? responseError.message
        : 'Unable to reach the service',
    ...(requestId ? { requestId } : {}),
    ...(axiosError.response?.status ? { status: axiosError.response.status } : {}),
  }
}
