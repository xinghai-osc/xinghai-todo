import { createHash, randomBytes, scrypt as nodeScrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scrypt = promisify(nodeScrypt)

export const digestToken = (value: string) => createHash('sha256').update(value).digest('hex')

export const createShareToken = () => {
  const token = randomBytes(32).toString('base64url')
  return { token, digest: digestToken(token) }
}

export const hashPassword = async (password: string) => {
  const salt = randomBytes(16).toString('hex')
  const derived = await scrypt(password, salt, 64) as Buffer
  return `scrypt:${salt}:${derived.toString('hex')}`
}

export const verifyPassword = async (password: string, encoded: string) => {
  const [algorithm, salt, stored] = encoded.split(':')
  if (algorithm !== 'scrypt' || !salt || !stored) return false
  const derived = await scrypt(password, salt, 64) as Buffer
  const expected = Buffer.from(stored, 'hex')
  return expected.length === derived.length && timingSafeEqual(expected, derived)
}
