import { and, eq } from 'drizzle-orm'
import { getDb } from '~~/server/database/db'
import { shareLinks } from '~~/server/database/schema'
import { requireOwner, jsonError } from '~~/server/utils/http'

export default defineEventHandler(async (event) => {
  const owner = await requireOwner()
  const id = getRouterParam(event, 'id')
  const db = getDb()
  if (!db || !id) return { ok: true, demo: true }
  const [share] = await db.update(shareLinks).set({ revokedAt: new Date(), updatedAt: new Date() }).where(and(eq(shareLinks.id, id), eq(shareLinks.ownerId, owner.id))).returning({ id: shareLinks.id })
  if (!share) return jsonError(404, '分享链接不存在')
  return { ok: true }
})
