import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import * as schema from './schema'

let database: ReturnType<typeof drizzle<typeof schema>> | undefined

export const getDb = () => {
  if (database) return database
  const config = useRuntimeConfig()
  if (!config.databaseUrl) return null
  const client = postgres(config.databaseUrl, { max: 5, prepare: false })
  database = drizzle(client, { schema })
  return database
}
