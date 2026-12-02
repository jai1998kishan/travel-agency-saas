import axios from 'axios'
import { frontendEnv } from '@/shared/config/env'
import { normalizeApiError } from './errors'

export const apiClient = axios.create({
  baseURL: frontendEnv.VITE_API_BASE_URL,
  timeout: 10_000,
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(normalizeApiError(error))
)
