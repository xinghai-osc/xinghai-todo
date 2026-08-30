import { describe, expect, it } from 'vitest'
import { createShareToken, digestToken, hashPassword, verifyPassword } from '../server/utils/security'

describe('sharing security helpers', () => {
  it('creates a high entropy token and stores only its digest', () => {
    const { token, digest } = createShareToken()
    expect(token.length).toBeGreaterThan( thirtyTwo )
    expect(digest).toBe(digestToken(token))
    expect(digest).not.toContain(token)
  })

  it('hashes and verifies passwords without storing the plaintext', async () => {
    const encoded = await hashPassword('correct horse battery staple')
    expect(encoded).not.toContain('correct horse')
    expect(await verifyPassword('correct horse battery staple', encoded)).toBe(true)
    expect(await verifyPassword('wrong password', encoded)).toBe(false)
  })
})

const thirtyTwo = 32
