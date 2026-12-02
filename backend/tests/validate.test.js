import { describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { validateRequest } from '../src/middlewares/validate.js'

const requestSchema = z.object({
  body: z.object({ name: z.string().min(1) }),
  params: z.object({}),
  query: z.object({}),
})

describe('request validation middleware', () => {
  it('stores the validated request sections before continuing', () => {
    const request = {
      body: { name: 'Workspace' },
      params: {},
      query: {},
    }
    const next = vi.fn()
    validateRequest(requestSchema)(request, {}, next)
    expect(request.validated.body.name).toBe('Workspace')
    expect(next).toHaveBeenCalledOnce()
    expect(next).toHaveBeenCalledWith()
  })

  it('forwards a safe centralized validation error for invalid input', () => {
    const request = { body: { name: '' }, params: {}, query: {} }
    const next = vi.fn()
    validateRequest(requestSchema)(request, {}, next)
    expect(next).toHaveBeenCalledOnce()
    expect(next.mock.calls[0][0]).toMatchObject({
      code: 'INVALID_REQUEST',
      statusCode: 400,
      message: 'Request validation failed',
    })
  })
})
