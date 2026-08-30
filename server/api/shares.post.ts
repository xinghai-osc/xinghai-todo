import { getDb } from '~~/server/database/db'
import { shareLinks, todoLists, todos } from '~~/server/database/schema'
import { shareLinkSchema } from '~~/shared/validation'
import { hashPassword, createShareToken } from '~~/server/utils/security'
import { jsonError, requireOwner } from '~~/server/utils/http'
import { and, eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const owner = await requireOwner()
  const payload = shareLinkSchema.safeParse(await readBody(event))
  if (!payload.success) return jsonError(400, '分享设置不合法', payload.error.flatten())
  const db = getDb()
  const { token, digest } = createShareToken()
  if (!db) return { data: { ...payload.data, id: `demo-share-${Date.now()}`, token, hasPassword: Boolean(payload.data.password) }, demo: true }
  if (payload.data.targetType === 'list') {
    const [list] = await db.select({ id: todoLists.id }).from(todoLists).where(and(eq(todoLists.id, payload.data.listId!), eq(todoLists.ownerId, owner.id))).limit(1)
    if (!list) return jsonError(404, '清单不存在')
  } else {
    const [todo] = await db.select({ id: todos.id }).from(todos).innerJoin(todoLists, eq(todoLists.id, todos.listId)).where(and(eq(todos.id, payload.data.todoId!), eq(todoLists.ownerId, owner.id))).limit(1)
    if (!todo) return jsonError(404, '任务不存在')
  }
  const [share] = await db.insert(shareLinks).values({ ownerId: owner.id, targetType: payload.data.targetType, listId: payload.data.listId, todoId: payload.data.todoId, name: payload.data.name, permission: payload.data.permission, tokenDigest: digest, passwordDigest: payload.data.password ? await hashPassword(payload.data.password) : null, expiresAt: payload.data.expiresAt ? new Date(payload.data.expiresAt) : null }).returning()
  return { data: { ...share, token } }
})
