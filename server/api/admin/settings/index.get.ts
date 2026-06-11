import { apiSuccess, requireAdmin } from '../../../utils/apiHelpers'
import { prisma } from '../../../utils/prisma'
import { handleServerError } from '../../../utils/finance'

export default defineEventHandler(async (event) => {
  try {
    requireAdmin(event)
    const settings = await prisma.appSetting.findMany({ orderBy: { key: 'asc' } })
    return apiSuccess(settings.map((setting) => ({
      key: setting.key,
      value: setting.value,
      updatedAt: setting.updatedAt.toISOString(),
    })))
  } catch (error) {
    handleServerError('admin:settings:list', error)
  }
})
