import { Router } from 'express'
import { getHealth, getHealthReadiness } from './health.controller.js'

export function createHealthRoutes() {
  const router = Router()
  router.get('/', getHealth)
  router.get('/ready', getHealthReadiness)
  return router
}
