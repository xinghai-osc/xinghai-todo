import { getDb } from '~~/server/database/db'
import { todos } from '~~/server/database/schema'
import { and, eq, isNull } from 'drizzle-orm'
import { requireOwner } from '~~/server/utils/http'

export default defineEventHandler(async (event) => {
  const owner = await requireOwner()
  const db = getDb()
  if (!db) return { data: [], demo: true }
  const listId = getQuery(event).listId?.toString()
  return { data: await db.select({ todo: todos }).from(todos).where(and(listId ? eq(todos.listId, listId) : undefined, isNull(todos.deletedAt))) }
})
