import { resetPasswordSchema } from '#shared/validation/auth'
import { ERROR_CODES } from '#shared/utils/api'
import { prisma } from '../../utils/prisma'
import { hashPassword, hashToken } from '../../utils/password'
import { apiSuccess, apiError, validateBody } from '../../utils/apiHelpers'
import { enforceRateLimit, RATE_LIMITS } from '../../utils/rateLimit'

export default defineEventHandler(async (event) => {
  enforceRateLimit(event, RATE_LIMITS.resetPassword)

  const input = await validateBody(event, resetPasswordSchema)

  const resetToken = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashToken(input.token) },
    include: { user: { select: { id: true, status: true, deletedAt: true } } },
  })

  if (
    !resetToken ||
    resetToken.usedAt ||
    resetToken.expiresAt < new Date() ||
    resetToken.user.status !== 'ACTIVE' ||
    resetToken.user.deletedAt
  ) {
    apiError(400, ERROR_CODES.TOKEN_INVALID, 'auth.tokenInvalid')
  }

  const passwordHash = await hashPassword(input.password)

  // Atomar əməliyyat: şifrə yenilənir, token istifadə olunmuş qeyd edilir,
  // bütün mövcud sessiyalar bağlanır.
  await prisma.$transaction([
    prisma.user.update({
      where: { id: resetToken.userId },
      data: { passwordHash },
    }),
    prisma.passwordResetToken.update({
      where: { id: resetToken.id },
      data: { usedAt: new Date() },
    }),
    prisma.session.deleteMany({ where: { userId: resetToken.userId } }),
  ])

  return apiSuccess({ reset: true })
})
