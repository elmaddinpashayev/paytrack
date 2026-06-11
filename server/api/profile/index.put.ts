import { updateProfileSchema } from '#shared/validation/profile'
import { prisma } from '../../utils/prisma'
import { toAuthUser } from '../../utils/session'
import { apiSuccess, validateBody, requireAuth } from '../../utils/apiHelpers'

/** Profil və üstünlüklərin yenilənməsi. Yalnız öz profilinə tətbiq olunur. */
export default defineEventHandler(async (event) => {
  const auth = requireAuth(event)
  const input = await validateBody(event, updateProfileSchema)

  const user = await prisma.user.update({
    where: { id: auth.user.id },
    data: {
      name: input.name,
      preference: {
        upsert: {
          create: {
            currency: input.currency,
            locale: input.locale,
            timezone: input.timezone,
            weekStartsOn: input.weekStartsOn,
          },
          update: {
            currency: input.currency,
            locale: input.locale,
            timezone: input.timezone,
            weekStartsOn: input.weekStartsOn,
          },
        },
      },
    },
    include: { preference: true },
  })

  return apiSuccess(toAuthUser(user))
})
