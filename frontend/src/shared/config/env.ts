import { z } from 'zod'

const frontendEnvironmentSchema = z.object({
  VITE_API_BASE_URL: z.string().url().default('http://localhost:3000/api'),
})

export const frontendEnv = frontendEnvironmentSchema.parse(import.meta.env)
