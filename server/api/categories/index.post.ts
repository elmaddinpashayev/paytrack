import { categoryCreateSchema } from '#shared/validation/finance'
import { apiSuccess, requireAuth, validateBody } from '../../utils/apiHelpers'
import { prisma } from '../../utils/prisma'
import { handleServerError, serializeCategory } from '../../utils/finance'

export default defineEventHandler(async (event) => {
  try {
    const auth = requireAuth(event)
    const input = await validateBody(event, categoryCreateSchema)

    const category = await prisma.category.create({
      data: {
        kind: 'PERSONAL',
        userId: auth.user.id,
        name: input.name,
        icon: input.icon,
        color: input.color,
        flow: input.flow,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    })

    setResponseStatus(event, 201)
    return apiSuccess(serializeCategory(category))
  } catch (error) {
    handleServerError('categories:create', error)
  }
})
