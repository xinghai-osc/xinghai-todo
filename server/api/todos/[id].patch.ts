import { and, eq, isNull } from 'drizzle-orm'
import { getDb } from '~~/server/database/db'
import { todos, todoLists } from '~~/server/database/schema'
import { updateTodoSchema } from '~~/shared/validation'
import { jsonError, requireOwner } from '~~/server/utils/http'

export default defineEventHandler(async (event) => {
  const owner = await requireOwner()
  const id = getRouterParam(event, 'id')
  const payload = updateTodoSchema.safeParse(await readBody(event))
  if (!id || !payload.success) return jsonError(400, '请求参数不合法')
  const db = getDb()
  if (!db) return { data: { id, ...payload.data }, demo: true }
  const [todo] = await db.select({ todo: todos }).from(todos).innerJoin(todoLists, eq(todoLists.id, todos.listId)).where(and(eq(todos.id, id), eq(todoLists.ownerId, owner.id), isNull(todos.deletedAt))).limit(1)
  if (!todo) return jsonError(404, '任务不存在')
  if (todo.todo.version !== payload.data.version) return jsonError(409, '任务已被其他设备修改', { currentVersion: todo.todo.version })
  const { version, ...changes } = payload.data
  const [updated] = await db.update(todos).set({ ...changes, version: version + 1, updatedAt: new Date(), completedAt: changes.completed === true ? new Date() : changes.completed === false ? null : undefined }).where(and(eq(todos.id, id), eq(todos.version, version))).returning()
  return { data: updated }
})
