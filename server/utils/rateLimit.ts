import type { H3Event } from 'h3'
import { ERROR_CODES } from '#shared/utils/api'
import { apiError } from './apiHelpers'

interface Bucket {
  count: number
  resetAt: number
}

/**
 * Sadə sliding-window rate limiter.
 *
 * QEYD: Yaddaş daxilində işlədiyi üçün hər serverless instansiyaya ayrıca
 * tətbiq olunur. Bu, brute-force hücumlarının sürətini ciddi şəkildə
 * azaldır, lakin çoxinstansiyalı production üçün gələcəkdə Upstash Redis
 * kimi xarici storage ilə əvəz edilməsi nəzərdə tutulub
 * (interfeys dəyişmir, yalnız store dəyişir). Bax: docs/security.md
 */
const buckets = new Map<string, Bucket>()

function cleanup(now: number) {
  if (buckets.size < 5000) return
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key)
  }
}

export interface RateLimitOptions {
  /** Unikal qayda adı, məsələn "auth:login" */
  name: string
  /** Pəncərə müddəti (ms) */
  windowMs: number
  /** Pəncərə daxilində maksimum cəhd sayı */
  max: number
  /** IP-yə əlavə açar (məsələn, normallaşdırılmış e-poçt) */
  key?: string
}

/** Limit aşıldıqda 429 qaytarır. */
export function enforceRateLimit(event: H3Event, options: RateLimitOptions) {
  const now = Date.now()
  cleanup(now)

  const ip = getRequestIP(event, { xForwardedFor: true }) ?? 'unknown'
  const key = `${options.name}:${ip}:${options.key ?? ''}`

  const bucket = buckets.get(key)
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + options.windowMs })
    return
  }

  bucket.count += 1
  if (bucket.count > options.max) {
    apiError(429, ERROR_CODES.RATE_LIMITED, 'auth.rateLimited')
  }
}

export const RATE_LIMITS = {
  login: { name: 'auth:login', windowMs: 10 * 60 * 1000, max: 10 },
  register: { name: 'auth:register', windowMs: 60 * 60 * 1000, max: 10 },
  forgotPassword: { name: 'auth:forgot', windowMs: 15 * 60 * 1000, max: 5 },
  resetPassword: { name: 'auth:reset', windowMs: 15 * 60 * 1000, max: 10 },
} as const
