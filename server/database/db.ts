import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import * as schema from './schema'

let database: ReturnType<typeof drizzle<typeof schema>> | undefined

export const getDb = () => {
  if (database) return database
  const config = useRuntimeConfig()
  if (!config.databaseUrl) {
    if (process.env.NODE_ENV === 'production' || !config.demoMode) {
      throw createError({ statusCode: 503, statusMessage: '数据库尚未配置' })
    }
    return null
  }
  const client = postgres(config.databaseUrl, { max: 5, prepare: false })
  database = drizzle(client, { schema })
  return database
}
