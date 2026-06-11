import type { H3Event } from 'h3'
import type { ZodSchema } from 'zod'
import { ERROR_CODES, type ApiSuccess, type ErrorCode } from '#shared/utils/api'
import type { SessionContext } from './session'

/** Uğurlu cavabı vahid strukturda qaytarır. */
export function apiSuccess<T, M = Record<string, unknown>>(
  data: T,
  meta?: M,
): ApiSuccess<T, M> {
  return meta === undefined
    ? { success: true, data }
    : { success: true, data, meta }
}

/** Vahid strukturda API xətası atır. Stack trace istifadəçiyə göstərilmir. */
export function apiError(
  statusCode: number,
  code: ErrorCode,
  message: string,
  fields?: Record<string, string>,
): never {
  throw createError({
    statusCode,
    data: {
      success: false,
      error: { code, message, ...(fields ? { fields } : {}) },
    },
  })
}

/**
 * Request body-ni Zod ilə validasiya edir.
 * Xəta halında sahə-səviyyəli mesajlarla 422 qaytarır.
 */
export async function validateBody<T>(
  event: H3Event,
  schema: ZodSchema<T>,
): Promise<T> {
  const body = await readBody(event).catch(() => null)
  const result = schema.safeParse(body)
  if (!result.success) {
    const fields: Record<string, string> = {}
    for (const issue of result.error.issues) {
      const path = issue.path.join('.')
      if (path && !fields[path]) fields[path] = issue.message
    }
    apiError(
      422,
      ERROR_CODES.VALIDATION_ERROR,
      'validation.genericInvalid',
      fields,
    )
  }
  return result.data
}

/** Autentifikasiya tələb edir. Sessiya yoxdursa 401 qaytarır. */
export function requireAuth(event: H3Event): SessionContext {
  const auth = event.context.auth
  if (!auth) {
    apiError(401, ERROR_CODES.UNAUTHORIZED, 'errors.forbidden')
  }
  return auth
}

/** Aktiv ADMIN rolu tələb edir. Əks halda 403 qaytarır. */
export function requireAdmin(event: H3Event): SessionContext {
  const auth = requireAuth(event)
  if (auth.user.role !== 'ADMIN' || auth.user.status !== 'ACTIVE') {
    apiError(403, ERROR_CODES.FORBIDDEN, 'errors.forbidden')
  }
  return auth
}
