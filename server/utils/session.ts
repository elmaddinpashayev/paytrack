import type { H3Event } from 'h3'
import type { Session, User, UserPreference } from '@prisma/client'
import { prisma } from './prisma'
import { generateToken, hashToken } from './password'
import type { AuthUser } from '#shared/utils/permissions'

export const SESSION_COOKIE = 'paytrack_session'
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30 // 30 gün
const SESSION_TOUCH_INTERVAL_MS = 1000 * 60 * 10 // lastUsedAt yeniləmə intervalı

export interface SessionContext {
  session: Session
  user: User & { preference: UserPreference | null }
}

function cookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: maxAgeSeconds,
  }
}

/** Yeni sessiya yaradır və HTTP-only cookie təyin edir. */
export async function createSession(event: H3Event, userId: string) {
  const token = generateToken()
  const session = await prisma.session.create({
    data: {
      tokenHash: hashToken(token),
      userId,
      ip: getRequestIP(event, { xForwardedFor: true }) ?? null,
      userAgent: getHeader(event, 'user-agent')?.slice(0, 255) ?? null,
      expiresAt: new Date(Date.now() + SESSION_TTL_MS),
    },
  })
  setCookie(event, SESSION_COOKIE, token, cookieOptions(SESSION_TTL_MS / 1000))
  return session
}

/** Cookie-dəki tokenə əsasən sessiyanı və istifadəçini yükləyir. */
export async function loadSession(
  event: H3Event,
): Promise<SessionContext | null> {
  const token = getCookie(event, SESSION_COOKIE)
  if (!token) return null

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: { include: { preference: true } } },
  })

  if (!session) return null

  if (session.expiresAt < new Date()) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => {})
    deleteCookie(event, SESSION_COOKIE, { path: '/' })
    return null
  }

  // Dayandırılmış / deaktiv hesabların mövcud sessiyaları da etibarsızdır
  if (session.user.status !== 'ACTIVE' || session.user.deletedAt) {
    await destroySession(event, session.id)
    return null
  }

  if (Date.now() - session.lastUsedAt.getTime() > SESSION_TOUCH_INTERVAL_MS) {
    await prisma.session
      .update({
        where: { id: session.id },
        data: { lastUsedAt: new Date() },
      })
      .catch(() => {})
  }

  const { user, ...rest } = session
  return { session: rest as Session, user }
}

/** Cari sessiyanı bağlayır və cookie-ni silir. */
export async function destroySession(event: H3Event, sessionId: string) {
  await prisma.session.delete({ where: { id: sessionId } }).catch(() => {})
  deleteCookie(event, SESSION_COOKIE, { path: '/' })
}

/** Cari sessiyadan başqa bütün sessiyaları bağlayır (şifrə dəyişəndə və s.). */
export async function destroyOtherSessions(
  userId: string,
  keepSessionId: string,
) {
  await prisma.session.deleteMany({
    where: { userId, id: { not: keepSessionId } },
  })
}

/** İstifadəçini client üçün təhlükəsiz formaya salır. */
export function toAuthUser(
  user: User & { preference: UserPreference | null },
): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt.toISOString(),
    preference: {
      currency: user.preference?.currency ?? 'AZN',
      locale: user.preference?.locale ?? 'az',
      timezone: user.preference?.timezone ?? 'Asia/Baku',
      weekStartsOn: user.preference?.weekStartsOn ?? 1,
      theme: user.preference?.theme ?? 'SYSTEM',
    },
  }
}
