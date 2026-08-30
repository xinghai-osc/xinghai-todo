import { and, eq, isNull } from 'drizzle-orm'
import { getDb } from '~~/server/database/db'
import { shareLinks } from '~~/server/database/schema'
import { requireOwner } from '~~/server/utils/http'

export default defineEventHandler(async () => {
  const owner = await requireOwner()
  const db = getDb()
  if (!db) return { data: [], demo: true }
  return { data: await db.select({ id: shareLinks.id, name: shareLinks.name, targetType: shareLinks.targetType, permission: shareLinks.permission, hasPassword: shareLinks.passwordDigest, expiresAt: shareLinks.expiresAt, revokedAt: shareLinks.revokedAt, lastAccessedAt: shareLinks.lastAccessedAt, createdAt: shareLinks.createdAt }).from(shareLinks).where(and(eq(shareLinks.ownerId, owner.id), isNull(shareLinks.revokedAt))) }
})
