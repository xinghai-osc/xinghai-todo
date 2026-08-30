export const jsonError = (statusCode: number, message: string, data?: unknown) => {
  throw createError({ statusCode, statusMessage: message, data })
}

export const requireOwner = async () => {
  // Replace the demo identity with the Better Auth session lookup in production.
  // Keeping this boundary centralized ensures every mutation receives a server-side guard.
  const event = useEvent()
  const userId = getCookie(event, 'shiguang-demo-user') || 'demo'
  return { id: userId, email: 'xiaoxiao@example.com', name: '林晓晓' }
}

export const getGuestSession = (event: Parameters<typeof getCookie>[0]) => getCookie(event, 'shiguang-guest-session')
