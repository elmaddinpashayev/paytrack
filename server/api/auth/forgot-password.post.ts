import { forgotPasswordSchema } from '#shared/validation/auth'
import { prisma } from '../../utils/prisma'
import { generateToken, hashToken } from '../../utils/password'
import { sendPasswordResetEmail } from '../../utils/email'
import { apiSuccess, validateBody } from '../../utils/apiHelpers'
import { enforceRateLimit, RATE_LIMITS } from '../../utils/rateLimit'

const RESET_TOKEN_TTL_MS = 1000 * 60 * 60 // 1 saat

export default defineEventHandler(async (event) => {
  enforceRateLimit(event, RATE_LIMITS.forgotPassword)

  const input = await validateBody(event, forgotPasswordSchema)

  const user = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true, email: true, status: true, deletedAt: true },
  })

  // Cavab e-poçtun mövcudluğundan asılı olmayaraq EYNİDİR —
  // istifadəçi hesablarının aşkarlanmasına qarşı müdafiə.
  if (user && user.status === 'ACTIVE' && !user.deletedAt) {
    // Köhnə istifadə olunmamış tokenlər etibarsızlaşdırılır
    await prisma.passwordResetToken.deleteMany({
      where: { userId: user.id, usedAt: null },
    })

    const token = generateToken()
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
      },
    })

    const config = useRuntimeConfig()
    const resetUrl = `${config.public.appUrl}/reset-password?token=${token}`
    await sendPasswordResetEmail(user.email, resetUrl)
  }

  return apiSuccess({ sent: true })
})
