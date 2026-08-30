import { getDb } from '~~/server/database/db'
import { todoLists } from '~~/server/database/schema'
import { eq } from 'drizzle-orm'
import { requireOwner } from '~~/server/utils/http'

export default defineEventHandler(async () => {
  const owner = await requireOwner()
  const db = getDb()
  if (!db) return { data: [], demo: true }
  return { data: await db.select().from(todoLists).where(eq(todoLists.ownerId, owner.id)) }
})
