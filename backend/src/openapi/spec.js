export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Travel Agency SaaS API',
    version: '0.1.0',
    description: 'Slice 0 infrastructure health checks.',
  },
  servers: [{ url: '/api' }],
  components: {
    parameters: {
      RequestId: {
        in: 'header',
        name: 'X-Request-ID',
        required: false,
        schema: { type: 'string', format: 'uuid' },
        description: 'Optional UUID correlation identifier. Invalid values are replaced.',
      },
    },
    schemas: {
      HealthResponse: {
        type: 'object',
        required: ['success', 'data', 'requestId'],
        properties: {
          success: { type: 'boolean', example: true },
          data: {
            type: 'object',
            properties: { status: { type: 'string', example: 'ok' } },
          },
          requestId: { type: 'string', format: 'uuid' },
        },
      },
      ErrorResponse: {
        type: 'object',
        required: ['success', 'error', 'requestId'],
        properties: {
          success: { type: 'boolean', example: false },
          error: {
            type: 'object',
            required: ['code', 'message'],
            properties: {
              code: { type: 'string', example: 'DATABASE_UNAVAILABLE' },
              message: { type: 'string' },
            },
          },
          requestId: { type: 'string', format: 'uuid' },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        summary: 'API liveness',
        description: 'Confirms that the API process is responding. Does not check the database.',
        parameters: [{ $ref: '#/components/parameters/RequestId' }],
        responses: {
          200: {
            description: 'API is live',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/HealthResponse' } },
            },
          },
        },
      },
    },
    '/health/ready': {
      get: {
        summary: 'Database readiness',
        description: 'Checks PostgreSQL connectivity and returns 503 when it is unavailable.',
        parameters: [{ $ref: '#/components/parameters/RequestId' }],
        responses: {
          200: {
            description: 'Database is ready',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/HealthResponse' } },
            },
          },
          503: {
            description: 'Database is unavailable',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } },
            },
          },
        },
      },
    },
  },
}
