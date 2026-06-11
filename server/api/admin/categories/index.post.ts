import { categoryCreateSchema } from '#shared/validation/finance'
import { apiSuccess, requireAdmin, validateBody } from '../../../utils/apiHelpers'
import { prisma } from '../../../utils/prisma'
import { handleServerError, serializeCategory } from '../../../utils/finance'
import { writeAuditLog } from '../../../utils/audit'

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[ə]/g, 'e')
    .replace(/[ı]/g, 'i')
    .replace(/[ö]/g, 'o')
    .replace(/[ü]/g, 'u')
    .replace(/[ş]/g, 's')
    .replace(/[ç]/g, 'c')
    .replace(/[ğ]/g, 'g')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export default defineEventHandler(async (event) => {
  try {
    const auth = requireAdmin(event)
    const input = await validateBody(event, categoryCreateSchema)
    const baseSlug = slugify(input.name) || 'kateqoriya'
    let slug = baseSlug
    let suffix = 1
    while (await prisma.category.findUnique({ where: { slug } })) {
      suffix += 1
      slug = `${baseSlug}-${suffix}`
    }

    const category = await prisma.category.create({
      data: {
        kind: 'SYSTEM',
        slug,
        name: input.name,
        icon: input.icon,
        color: input.color,
        flow: input.flow,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    })

    await writeAuditLog(event, {
      actorId: auth.user.id,
      action: 'admin.category.create',
      targetType: 'Category',
      targetId: category.id,
      metadata: { name: category.name, flow: category.flow },
    })

    setResponseStatus(event, 201)
    return apiSuccess(serializeCategory(category))
  } catch (error) {
    handleServerError('admin:categories:create', error)
  }
})
