import { Writable } from 'node:stream'
import request from 'supertest'
import { describe, expect, it, vi } from 'vitest'
import { createApp } from '../src/app.js'
import { createLogger } from '../src/logging/logger.js'
import { errorHandler } from '../src/middlewares/errorHandler.js'

function createLogCapture() {
  let output = ''
  const destination = new Writable({
    write(chunk, _encoding, callback) {
      output += chunk.toString()
      callback()
    },
  })
  return { destination, read: () => output }
}

describe('Slice 0 API foundation', () => {
  it('returns liveness with an automatically generated and propagated request ID', async () => {
    const app = createApp({ environment: 'test' })
    const response = await request(app).get('/api/health')
    expect(response.status).toBe(200)
    expect(response.headers['x-request-id']).toBe(response.body.requestId)
    expect(response.body).toMatchObject({
      success: true,
      data: { status: 'ok', service: 'api' },
    })
  })

  it('accepts a UUID correlation ID and returns database readiness', async () => {
    const requestId = 'c5a73b14-38b8-4daf-a05f-adb66f490ac6'
    const database = { $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]) }
    const app = createApp({ database, environment: 'test' })
    const response = await request(app).get('/api/health/ready').set('X-Request-ID', requestId)
    expect(response.status).toBe(200)
    expect(response.headers['x-request-id']).toBe(requestId)
    expect(response.body.data.database).toBe('ready')
    expect(database.$queryRaw).toHaveBeenCalledOnce()
  })

  it('uses the standard error shape and retains the request ID for unexpected failures', async () => {
    const database = {
      $queryRaw: vi.fn().mockRejectedValue(new Error('private connection detail')),
    }
    const app = createApp({ database, environment: 'test' })
    const response = await request(app).get('/api/health/ready')
    expect(response.status).toBe(503)
    expect(response.body).toMatchObject({
      success: false,
      error: { code: 'DATABASE_UNAVAILABLE', message: 'An unexpected error occurred' },
      requestId: response.headers['x-request-id'],
    })
    expect(JSON.stringify(response.body)).not.toContain('private connection detail')
  })

  it('hides internal exception details in the standard 500 response', () => {
    const response = {
      locals: { requestId: '4ba4e62d-96a1-4d81-a20e-adf5340d1729' },
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    }
    const request = {
      id: response.locals.requestId,
      log: { error: vi.fn() },
    }
    errorHandler(new Error('customer secret detail'), request, response, vi.fn())
    expect(response.status).toHaveBeenCalledWith(500)
    expect(response.json).toHaveBeenCalledWith({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' },
      requestId: response.locals.requestId,
    })
    expect(JSON.stringify(response.json.mock.calls)).not.toContain('customer secret detail')
  })

  it('normalizes malformed JSON as a client error', async () => {
    const app = createApp({ environment: 'test' })
    const response = await request(app)
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{')
    expect(response.status).toBe(400)
    expect(response.body.error.code).toBe('INVALID_REQUEST')
    expect(response.body.requestId).toBe(response.headers['x-request-id'])
  })

  it('returns a consistent not-found error', async () => {
    const app = createApp({ environment: 'test' })
    const response = await request(app).get('/not-a-route')
    expect(response.status).toBe(404)
    await request(app).get('/api/health?email=customer%40example.com')
    expect(response.body.error.code).toBe('NOT_FOUND')
    expect(response.body.requestId).toBe(response.headers['x-request-id'])
  })

  it('documents only the implemented health endpoints in development', async () => {
    const app = createApp({ environment: 'development' })
    const response = await request(app).get('/api-docs/')
    expect(response.status).toBe(200)
    expect(response.text).toContain('id="swagger-ui"')
    const specification = await request(app).get('/api-docs/swagger-ui-init.js')
    expect(specification.text).toContain('Travel Agency SaaS API')
    expect(specification.text).toContain('/health/ready')
  })

  it('does not log credentials, customer fields, or query strings', async () => {
    const capture = createLogCapture()
    const logger = createLogger({ environment: 'production', destination: capture.destination })
    const app = createApp({ logger, environment: 'test' })
    logger.info(
      {
        password: 'plain-password',
        customerEmail: 'customer@example.com',
        paymentCredential: 'payment-secret',
        razorpayKeySecret: 'razorpay-key-secret',
        privateDocumentUrl: 'https://private.example/document',
      },
      'Sensitive values should be redacted'
    )
    const response = await request(app)
      .post(
        '/private/https%3A%2F%2Fprivate.example%2Fdoc?email=customer%40example.com&document=https%3A%2F%2Fprivate.example%2Fdoc'
      )
      .set('Authorization', 'Bearer very-secret-jwt')
      .set('Cookie', 'session=secret-cookie')
      .set('X-Request-ID', 'bad-correlation-value')
      .send({
        password: 'body-password',
        token: 'body-token',
        razorpayKeySecret: 'payment-body-secret',
        privateDocumentUrl: 'https://private.example/body-document',
        customerEmail: 'private-customer@example.com',
      })
    expect(response.status).toBe(404)
    const healthResponse = await request(app).get('/api/health?email=customer%40example.com')
    expect(healthResponse.status).toBe(200)
    expect(capture.read()).not.toContain('very-secret-jwt')
    expect(capture.read()).not.toContain('secret-cookie')
    expect(capture.read()).not.toContain('plain-password')
    expect(capture.read()).not.toContain('payment-secret')
    expect(capture.read()).not.toContain('razorpay-key-secret')
    expect(capture.read()).not.toContain('body-password')
    expect(capture.read()).not.toContain('body-token')
    expect(capture.read()).not.toContain('customer%40example.com')
    expect(capture.read()).not.toContain('private-customer@example.com')
    expect(capture.read()).not.toContain('private.example')
    expect(capture.read()).toContain('"route":"/api/health"')
  })

  it('does not expose Swagger UI outside development', async () => {
    const app = createApp({ environment: 'production' })
    expect((await request(app).get('/api-docs')).status).toBe(404)
  })
})
