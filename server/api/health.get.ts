import { getDb } from '~~/server/database/db'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  try {
    const db = getDb()
    if (db) await db.execute('select 1')
    setResponseStatus(event, 200)
    return {
      status: 'ok',
      service: 'shiguang',
      database: db ? 'connected' : 'demo',
      timestamp: new Date().toISOString(),
    }
  } catch (error) {
    setResponseStatus(event, 503)
    return {
      status: 'degraded',
      service: 'shiguang',
      database: 'unavailable',
      configuration: config.authSecret ? 'ok' : 'missing-auth-secret',
      timestamp: new Date().toISOString(),
      error: process.env.NODE_ENV === 'production' ? undefined : String(error),
    }
  }
})
