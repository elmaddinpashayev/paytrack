import { registerSchema } from '#shared/validation/auth'
import { ERROR_CODES } from '#shared/utils/api'
import { prisma } from '../../utils/prisma'
import { hashPassword } from '../../utils/password'
import { createSession, toAuthUser } from '../../utils/session'
import { apiSuccess, apiError, validateBody } from '../../utils/apiHelpers'
import { enforceRateLimit, RATE_LIMITS } from '../../utils/rateLimit'

export default defineEventHandler(async (event) => {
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
})
