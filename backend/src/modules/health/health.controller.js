import { getLiveness, getReadiness } from './health.service.js'
import { sendSuccess } from '../../http/apiResponse.js'

export function getHealth(request, response) {
  request.logRoute = '/api/health'
  return sendSuccess(response, getLiveness())
}

export async function getHealthReadiness(request, response) {
  request.logRoute = '/api/health/ready'
  const data = await getReadiness(response.locals.database)
  return sendSuccess(response, data)
}
