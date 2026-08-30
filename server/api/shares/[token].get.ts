import { and, eq, isNull, or, gt } from 'drizzle-orm'
import { getDb } from '~~/server/database/db'
import { shareLinks, todoLists, todos } from '~~/server/database/schema'
import { digestToken } from '~~/server/utils/security'
import { jsonError } from '~~/server/utils/http'

export default defineEventHandler(async (event) => {
  const token = getRouterParam(event, 'token')
  if (!token) return jsonError(404, '分享链接不存在')
  const db = getDb()
  if (!db) return { data: { name: '项目协作空间', permission: 'edit', requiresPassword: true, targetType: 'list' }, demo: true }
  const [share] = await db.select().from(shareLinks).where(and(eq(shareLinks.tokenDigest, digestToken(token)), isNull(shareLinks.revokedAt), or(isNull(shareLinks.expiresAt), gt(shareLinks.expiresAt, new Date())))).limit(1)
  if (!share) return jsonError(404, '分享链接不存在或已失效')
  const [target] = share.targetType === 'list' ? await db.select({ id: todoLists.id, name: todoLists.name }).from(todoLists).where(eq(todoLists.id, share.listId!)).limit(1) : await db.select({ id: todos.id, title: todos.title }).from(todos).where(eq(todos.id, share.todoId!)).limit(1)
  return { data: { id: share.id, name: share.name, targetType: share.targetType, permission: share.permission, requiresPassword: Boolean(share.passwordDigest), target } }
})
