import { z } from 'zod'

export const SUPPORTED_CURRENCIES = ['AZN'] as const
export const SUPPORTED_LOCALES = ['az'] as const

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'validation.nameRequired').max(100),
  currency: z.enum(SUPPORTED_CURRENCIES),
  locale: z.enum(SUPPORTED_LOCALES),
  timezone: z.string().trim().min(1).max(64),
  weekStartsOn: z.union([z.literal(0), z.literal(1)]),
})

export const updateThemeSchema = z.object({
  theme: z.enum(['LIGHT', 'DARK', 'SYSTEM']),
})

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>
