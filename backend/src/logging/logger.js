import pino from 'pino'

const sensitivePaths = [
  'req.headers.authorization',
  'req.headers.cookie',
  'req.headers["set-cookie"]',
  'req.headers["x-api-key"]',
  'authorization',
  '*.authorization',
  'cookie',
  '*.cookie',
  'set-cookie',
  '*.set-cookie',
  'password',
  '*.password',
  'token',
  '*.token',
  'jwt',
  '*.jwt',
  'paymentCredential',
  '*.paymentCredential',
  'paymentSecret',
  '*.paymentSecret',
  'razorpayKeySecret',
  '*.razorpayKeySecret',
  'privateDocumentUrl',
  '*.privateDocumentUrl',
  'privateUrl',
  '*.privateUrl',
  'signedUrl',
  '*.signedUrl',
  'customerEmail',
  '*.customerEmail',
  'email',
  '*.email',
  'phone',
  '*.phone',
  'customerName',
  '*.customerName',
  'customerPhone',
  '*.customerPhone',
  'passportNumber',
  '*.passportNumber',
  'documentUrl',
  '*.documentUrl',
  'address',
  '*.address',
  'razorpayKeyId',
  '*.razorpayKeyId',
  'razorpaySecret',
  '*.razorpaySecret',
  'razorpayWebhookSecret',
  '*.razorpayWebhookSecret',
  'apiKey',
  '*.apiKey',
  'apiSecret',
  '*.apiSecret',
  'err.message',
  'err.stack',
]

export function createLogger({ environment = 'development', destination } = {}) {
  const localPretty =
    environment === 'development'
      ? {
          colorize: true,
          translateTime: 'SYS:standard',
          singleLine: true,
        }
      : undefined

  return pino(
    {
      level: environment === 'test' ? 'silent' : 'info',
      redact: {
        paths: sensitivePaths,
        censor: '[Redacted]',
      },
      ...(localPretty ? { transport: { target: 'pino-pretty', options: localPretty } } : {}),
    },
    destination
  )
}
