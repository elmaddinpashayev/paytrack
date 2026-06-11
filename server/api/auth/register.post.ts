import { registerSchema } from '#shared/validation/auth'
import { ERROR_CODES } from '#shared/utils/api'
import { prisma } from '../../utils/prisma'
import { hashPassword } from '../../utils/password'
import { createSession, toAuthUser } from '../../utils/session'
import { apiSuccess, apiError, validateBody } from '../../utils/apiHelpers'
import { enforceRateLimit, RATE_LIMITS } from '../../utils/rateLimit'

function isClientHttpError(error: unknown) {
  return (
    typeof error === 'object' &&
    error !== null &&
    'statusCode' in error &&
    typeof error.statusCode === 'number' &&
    error.statusCode >= 400 &&
    error.statusCode < 500
  )
}

function sanitizeErrorMessage(message: string) {
  return message
    .replace(/postgres(?:ql)?:\/\/\S+/gi, '[redacted-postgres-url]')
    .replace(/\/\/([^:\s/@]+):([^@\s/]+)@/g, '//[redacted-credentials]@')
}

function logRegisterError(error: unknown) {
  if (error instanceof Error) {
    const maybePrismaError = error as Error & {
      code?: string
      clientVersion?: string
      statusCode?: number
    }

    console.error('[auth:register] unexpected error', {
      name: error.name,
      message: sanitizeErrorMessage(error.message),
      code: maybePrismaError.code,
      clientVersion: maybePrismaError.clientVersion,
      statusCode: maybePrismaError.statusCode,
    })
    return
  }

  console.error('[auth:register] unexpected non-error thrown', {
    type: typeof error,
  })
}

export default defineEventHandler(async (event) => {
  try {
    enforceRateLimit(event, RATE_LIMITS.register)

    const input = await validateBody(event, registerSchema)

    const existing = await prisma.user.findUnique({
      where: { email: input.email },
      select: { id: true },
    })

    if (existing) {
      // E-poçtun mövcudluğunu birbaşa açıqlamamaq üçün ümumi validasiya
      // xətası qaytarılır.
      apiError(422, ERROR_CODES.VALIDATION_ERROR, 'validation.genericInvalid', {
        email: 'validation.emailInvalid',
      })
    }

    const passwordHash = await hashPassword(input.password)

    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
        preference: { create: {} },
        lastLoginAt: new Date(),
      },
      include: { preference: true },
    })

    await createSession(event, user.id)

    setResponseStatus(event, 201)
    return apiSuccess(toAuthUser(user))
  } catch (error) {
    if (isClientHttpError(error)) throw error
    logRegisterError(error)
    apiError(500, ERROR_CODES.INTERNAL_ERROR, 'errors.internal')
  }
})
