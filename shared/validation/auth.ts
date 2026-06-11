import { z } from "zod"

/** E-poçtu normallaşdırır: boşluqları kəsir və kiçik hərflərə çevirir. */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export const emailSchema = z
  .string()
  .trim()
  .min(3, "validation.emailInvalid")
  .max(254, "validation.emailInvalid")
  .email("validation.emailInvalid")
  .transform(normalizeEmail)

/**
 * Şifrə qaydaları: minimum 8 simvol, ən azı bir hərf və bir rəqəm.
 * Şifrələr heç vaxt açıq mətn şəklində saxlanmır və loglanmır.
 */
export const passwordSchema = z
  .string()
  .min(8, "validation.passwordMin")
  .max(128, "validation.passwordMin")
  .refine((v) => /[A-Za-zƏəİıÖöÜüŞşÇçĞğ]/.test(v) && /\d/.test(v), {
    message: "validation.passwordWeak",
  })

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "validation.nameRequired").max(100),
    email: emailSchema,
    password: passwordSchema,
    passwordConfirm: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: "validation.passwordMismatch",
    path: ["passwordConfirm"],
  })

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "validation.genericInvalid").max(128),
})

export const forgotPasswordSchema = z.object({
  email: emailSchema,
})

export const resetPasswordSchema = z
  .object({
    token: z.string().min(20).max(200),
    password: passwordSchema,
    passwordConfirm: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: "validation.passwordMismatch",
    path: ["passwordConfirm"],
  })

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "validation.genericInvalid").max(128),
    password: passwordSchema,
    passwordConfirm: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: "validation.passwordMismatch",
    path: ["passwordConfirm"],
  })

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
