import type { H3Event } from 'h3'
import type { Prisma } from '@prisma/client'
import { prisma } from './prisma'

/**
 * Admin əməliyyatlarının audit jurnalı.
 * Metadata-da heç vaxt şifrə, sessiya cookie-si, reset tokeni və ya
 * istifadəçinin maliyyə qeydləri saxlanmır.
 */
export async function writeAuditLog(
  event: H3Event,
  entry: {
    actorId: string
    action: string
    targetType: string
    targetId?: string
    metadata?: Prisma.InputJsonValue
  },
) {
  await prisma.auditLog.create({
    data: {
      actorId: entry.actorId,
      action: entry.action,
      targetType: entry.targetType,
      targetId: entry.targetId ?? null,
      metadata: entry.metadata ?? undefined,
      ip: getRequestIP(event, { xForwardedFor: true }) ?? null,
      userAgent: getHeader(event, 'user-agent')?.slice(0, 255) ?? null,
    },
  })
}
