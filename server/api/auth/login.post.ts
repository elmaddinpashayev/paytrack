import { loginSchema } from '#shared/validation/auth'
import { ERROR_CODES } from '#shared/utils/api'
import { prisma } from '../../utils/prisma'
import { verifyPassword, hashPassword } from '../../utils/password'
import { createSession, toAuthUser } from '../../utils/session'
import { apiSuccess, apiError, validateBody } from '../../utils/apiHelpers'
import { enforceRateLimit, RATE_LIMITS } from '../../utils/rateLimit'

// İstifadəçi tapılmadıqda da şifrə yoxlaması qədər vaxt sərf etmək üçün
// (user enumeration timing müdafiəsi) əvvəlcədən hazırlanmış dummy hash.
let dummyHashPromise: Promise<string> | null = null
function getDummyHash() {
  dummyHashPromise ??= hashPassword('dummy-password-0')
  return dummyHashPromise
}

export default defineEventHandler(async (event) => {
  const input = await validateBody(event, loginSchema)

  enforceRateLimit(event, { ...RATE_LIMITS.login, key: input.email })

  const user = await prisma.user.findUnique({
    where: { email: input.email },
    include: { preference: true },
  })

  if (!user || user.deletedAt) {
    await verifyPassword(await getDummyHash(), input.password)
    apiError(
      401,
      ERROR_CODES.INVALID_CREDENTIALS,
      'auth.invalidCredentials',
    )
  }

  const valid = await verifyPassword(user.passwordHash, input.password)
  if (!valid) {
    apiError(
      401,
      ERROR_CODES.INVALID_CREDENTIALS,
      'auth.invalidCredentials',
    )
  }

  if (user.status === 'SUSPENDED') {
    apiError(403, ERROR_CODES.ACCOUNT_SUSPENDED, 'auth.accountSuspended')
  }
  if (user.status === 'DEACTIVATED') {
    apiError(403, ERROR_CODES.ACCOUNT_DEACTIVATED, 'auth.accountDeactivated')
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  })

  await createSession(event, user.id)

  return apiSuccess(toAuthUser(user))
})
