import { apiSuccess, requireAdmin } from '../../../utils/apiHelpers'
import { prisma } from '../../../utils/prisma'
import { handleServerError, serializeCategory } from '../../../utils/finance'

export default defineEventHandler(async (event) => {
  try {
    requireAdmin(event)
    const categories = await prisma.category.findMany({
      where: { kind: 'SYSTEM', archivedAt: null },
      orderBy: [{ flow: 'asc' }, { sortOrder: 'asc' }, { name: 'asc' }],
    })
    return apiSuccess(categories.map(serializeCategory))
  } catch (error) {
    handleServerError('admin:categories:list', error)
  }
})
