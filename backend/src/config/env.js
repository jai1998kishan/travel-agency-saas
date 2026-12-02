import { z } from 'zod'

const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z
    .string()
    .url()
    .refine((value) => value.startsWith('postgres://') || value.startsWith('postgresql://'), {
      message: 'DATABASE_URL must use the postgres or postgresql protocol',
    }),
  CORS_ORIGIN: z.string().url().default('http://localhost:5173'),
})

export function validateEnv(input) {
  return environmentSchema.parse(input)
}

export { environmentSchema }
