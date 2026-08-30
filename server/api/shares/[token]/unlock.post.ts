import { and, eq, isNull, or, gt } from 'drizzle-orm'
import { getDb } from '~~/server/database/db'
import { shareLinks, shareSessions } from '~~/server/database/schema'
import { digestToken, verifyPassword } from '~~/server/utils/security'
import { jsonError } from '~~/server/utils/http'
import { randomBytes } from 'node:crypto'

export default defineEventHandler(async (event) => {
  const token = getRouterParam(event, 'token')
  const body = await readBody<{ password?: string; nickname?: string }>(event)
  if (!token || !body?.nickname?.trim()) return jsonError(400, '请填写昵称')
  const db = getDb()
  if (!db) { setCookie(event, 'shiguang-guest-session', `demo-${Date.now()}`, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 60 * 60 * 24 }); return { ok: true, demo: true } }
  const [share] = await db.select().from(shareLinks).where(and(eq(shareLinks.tokenDigest, digestToken(token)), isNull(shareLinks.revokedAt), or(isNull(shareLinks.expiresAt), gt(shareLinks.expiresAt, new Date())))).limit(1)
  if (!share) return jsonError(404, '分享链接不存在或已失效')
  if (share.passwordDigest && (!body.password || !(await verifyPassword(body.password, share.passwordDigest)))) return jsonError(403, '密码不正确')
  const sessionToken = randomBytes(32).toString('base64url')
  await db.insert(shareSessions).values({ shareLinkId: share.id, tokenDigest: digestToken(sessionToken), nickname: body.nickname.trim(), expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7) })
  await db.update(shareLinks).set({ lastAccessedAt: new Date() }).where(eq(shareLinks.id, share.id))
  setCookie(event, 'shiguang-guest-session', sessionToken, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 60 * 60 * 24 * 7, path: '/' })
  return { ok: true }
})
