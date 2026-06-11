import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { hash, verify } from '@node-rs/argon2'

/**
 * Şifrələr Argon2id ilə hash edilir (OWASP tövsiyə olunan parametrlər).
 * Açıq mətn şifrə heç vaxt saxlanmır və loglanmır.
 */
const ARGON2_OPTIONS = {
  memoryCost: 19456, // 19 MiB
  timeCost: 2,
  parallelism: 1,
}

export function hashPassword(password: string): Promise<string> {
  return hash(password, ARGON2_OPTIONS)
}

export async function verifyPassword(
  passwordHash: string,
  password: string,
): Promise<boolean> {
  try {
    return await verify(passwordHash, password)
  } catch {
    return false
  }
}

/** Sessiya və reset tokenləri üçün kriptoqrafik təsadüfi dəyər. */
export function generateToken(bytes = 32): string {
  return randomBytes(bytes).toString('base64url')
}

/**
 * Tokenlər bazada açıq şəkildə yox, SHA-256 hash kimi saxlanır.
 * Baza sızsa belə aktiv sessiyalar oğurlana bilmir.
 */
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

/** Sabit vaxtlı müqayisə — timing hücumlarına qarşı. */
export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a)
  const bufB = Buffer.from(b)
  if (bufA.length !== bufB.length) return false
  return timingSafeEqual(bufA, bufB)
}
