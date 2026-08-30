import { getDb } from '~~/server/database/db'
import { todos, todoLists } from '~~/server/database/schema'
import { createTodoSchema } from '~~/shared/validation'
import { eq } from 'drizzle-orm'
import { requireOwner, jsonError } from '~~/server/utils/http'

export default defineEventHandler(async (event) => {
  const owner = await requireOwner()
  const payload = createTodoSchema.safeParse(await readBody(event))
  if (!payload.success) return jsonError(400, '请求参数不合法', payload.error.flatten())
  const db = getDb()
  if (!db) return { data: { ...payload.data, id: `demo-${Date.now()}`, ownerId: owner.id }, demo: true }
  const [list] = await db.select({ id: todoLists.id }).from(todoLists).where(eq(todoLists.id, payload.data.listId)).limit(1)
  if (!list) return jsonError(404, '清单不存在')
  const [todo] = await db.insert(todos).values(payload.data).returning()
  return { data: todo }
})
