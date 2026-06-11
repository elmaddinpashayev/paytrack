export type Role = 'USER' | 'ADMIN'
export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED'
export type ThemeOption = 'LIGHT' | 'DARK' | 'SYSTEM'

/** Client-ə göndərilən istifadəçi məlumatı. Şifrə hash-i heç vaxt daxil edilmir. */
export interface AuthUser {
  id: string
  name: string
  email: string
  role: Role
  status: AccountStatus
  createdAt: string
  preference: {
    currency: string
    locale: string
    timezone: string
    weekStartsOn: number
    theme: ThemeOption
  }
}

/** Hesab sistemə daxil ola bilərmi? */
export function canSignIn(status: AccountStatus): boolean {
  return status === 'ACTIVE'
}

/** Admin panelinə giriş icazəsi. */
export function isAdmin(
  user: Pick<AuthUser, 'role' | 'status'> | null | undefined,
): boolean {
  return user?.role === 'ADMIN' && user.status === 'ACTIVE'
}

/**
 * Resurs sahibliyi yoxlaması. Sahiblik HƏMİŞƏ server sessiyasındakı
 * istifadəçi ID-si ilə müqayisə olunur, request body-dəki ID ilə yox.
 */
export function ownsResource(
  user: Pick<AuthUser, 'id'>,
  resourceUserId: string,
): boolean {
  return user.id === resourceUserId
}
