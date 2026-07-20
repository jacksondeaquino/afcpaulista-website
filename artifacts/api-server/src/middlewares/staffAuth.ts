import type { NextFunction, Request, Response } from 'express'
import { getAuth, clerkClient } from '@clerk/express'

const EMAIL_CACHE_TTL_MS = 60_000
const emailCache = new Map<string, { email: string | null; expiresAt: number }>()

function allowedStaffEmails(): Set<string> {
  return new Set(
    (process.env.STAFF_EMAILS ?? '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean)
  )
}

function legacyTokenMatches(req: Request): boolean {
  const staffToken = process.env.STAFF_API_TOKEN
  if (!staffToken) return false
  const authHeader = req.headers.authorization ?? ''
  const provided = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : ''
  return Boolean(provided) && provided === staffToken
}

async function primaryEmailForUser(userId: string): Promise<string | null> {
  const cached = emailCache.get(userId)
  if (cached && cached.expiresAt > Date.now()) return cached.email

  const user = await clerkClient.users.getUser(userId)
  const primary =
    user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId) ?? user.emailAddresses[0]
  const email = primary?.emailAddress?.toLowerCase() ?? null
  emailCache.set(userId, { email, expiresAt: Date.now() + EMAIL_CACHE_TTL_MS })
  return email
}

/**
 * Requires either an authenticated Clerk session from an authorized staff
 * member (email listed in STAFF_EMAILS) or, as a temporary legacy fallback,
 * the shared STAFF_API_TOKEN bearer token.
 */
/** Email of the authenticated staff member, or null for the legacy shared token. */
export function staffActorEmail(res: Response): string | null {
  const email = (res.locals as Record<string, unknown>)['staffActorEmail']
  return typeof email === 'string' ? email : null
}

export async function requireStaff(req: Request, res: Response, next: NextFunction): Promise<void> {
  if (legacyTokenMatches(req)) {
    res.locals['staffActorEmail'] = null
    next()
    return
  }

  const auth = getAuth(req)
  if (!auth?.userId) {
    res.status(401).json({ error: 'Autenticação necessária' })
    return
  }

  const allowed = allowedStaffEmails()
  if (allowed.size === 0) {
    req.log.warn({ userId: auth.userId }, 'STAFF_EMAILS not configured; denying staff access')
    res.status(403).json({
      error: 'Acesso da equipe não configurado. Defina STAFF_EMAILS com os e-mails autorizados.',
    })
    return
  }

  let email: string | null
  try {
    email = await primaryEmailForUser(auth.userId)
  } catch (err) {
    req.log.warn(
      { userId: auth.userId, err: err instanceof Error ? err.message : String(err) },
      'Failed to load Clerk user while checking staff access'
    )
    res.status(503).json({ error: 'Não foi possível verificar o acesso. Tente novamente.' })
    return
  }

  if (!email || !allowed.has(email)) {
    req.log.info({ userId: auth.userId, email }, 'Signed-in user is not an authorized staff member')
    res.status(403).json({ error: 'Sua conta não tem acesso à área da equipe.' })
    return
  }

  res.locals['staffActorEmail'] = email
  next()
}
