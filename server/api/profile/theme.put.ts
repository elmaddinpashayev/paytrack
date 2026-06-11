import { updateThemeSchema } from '#shared/validation/profile'
import { prisma } from '../../utils/prisma'
import { apiSuccess, validateBody, requireAuth } from '../../utils/apiHelpers'

/** Tema seçiminin yadda saxlanması. */
export default defineEventHandler(async (event) => {
  const auth = requireAuth(event)
  const input = await validateBody(event, updateThemeSchema)

  await prisma.userPreference.upsert({
    where: { userId: auth.user.id },
    create: { userId: auth.user.id, theme: input.theme },
    update: { theme: input.theme },
  })

  return apiSuccess({ theme: input.theme })
})
