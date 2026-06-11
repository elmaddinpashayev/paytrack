import { changePasswordSchema } from '#shared/validation/auth'
import { ERROR_CODES } from '#shared/utils/api'
import { prisma } from '../../utils/prisma'
import { hashPassword, verifyPassword } from '../../utils/password'
import { destroyOtherSessions } from '../../utils/session'
import {
  apiSuccess,
  apiError,
  validateBody,
  requireAuth,
} from '../../utils/apiHelpers'

export default defineEventHandler(async (event) => {
  const auth = requireAuth(event)
  const input = await validateBody(event, changePasswordSchema)

  const valid = await verifyPassword(
    auth.user.passwordHash,
    input.currentPassword,
  )
  if (!valid) {
    apiError(422, ERROR_CODES.VALIDATION_ERROR, 'validation.genericInvalid', {
      currentPassword: 'auth.invalidCredentials',
    })
  }

  const passwordHash = await hashPassword(input.password)
  await prisma.user.update({
    where: { id: auth.user.id },
    data: { passwordHash },
  })

  // Şifrə dəyişdikdən sonra digər bütün sessiyalar bağlanır
  await destroyOtherSessions(auth.user.id, auth.session.id)

  return apiSuccess({ changed: true })
})
