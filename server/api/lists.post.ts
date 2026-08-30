import { getDb } from '~~/server/database/db'
import { todoLists } from '~~/server/database/schema'
import { createListSchema } from '~~/shared/validation'
import { requireOwner, jsonError } from '~~/server/utils/http'

export default defineEventHandler(async (event) => {
  const owner = await requireOwner()
  const payload = createListSchema.safeParse(await readBody(event))
  if (!payload.success) return jsonError(400, '请求参数不合法', payload.error.flatten())
  const db = getDb()
  if (!db) return { data: { ...payload.data, id: `demo-${Date.now()}`, ownerId: owner.id }, demo: true }
  const [list] = await db.insert(todoLists).values({ ...payload.data, ownerId: owner.id }).returning()
  return { data: list }
})
