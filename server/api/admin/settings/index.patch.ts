import { z } from 'zod'
import { apiSuccess, requireAdmin, validateBody } from '../../../utils/apiHelpers'
import { prisma } from '../../../utils/prisma'
import { handleServerError } from '../../../utils/finance'
import { writeAuditLog } from '../../../utils/audit'

const settingsSchema = z.object({
  registrationOpen: z.boolean().optional(),
  maintenanceMessage: z.string().max(500).optional(),
})

export default defineEventHandler(async (event) => {
  try {
    const auth = requireAdmin(event)
    const input = await validateBody(event, settingsSchema)
    const entries = Object.entries(input)

    const settings = await prisma.$transaction(
      entries.map(([key, value]) =>
        prisma.appSetting.upsert({
          where: { key },
          update: { value },
          create: { key, value },
        }),
      ),
    )

    await writeAuditLog(event, {
      actorId: auth.user.id,
      action: 'admin.settings.update',
      targetType: 'AppSetting',
      metadata: { keys: entries.map(([key]) => key) },
    })

    return apiSuccess(settings.map((setting) => ({
      key: setting.key,
      value: setting.value,
      updatedAt: setting.updatedAt.toISOString(),
    })))
  } catch (error) {
    handleServerError('admin:settings:update', error)
  }
})
