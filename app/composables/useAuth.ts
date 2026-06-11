import type { AuthUser } from '#shared/utils/permissions'
import type { ApiSuccess } from '#shared/utils/api'

interface ApiErrorPayload {
  success: false
  error: { code: string; message: string; fields?: Record<string, string> }
}

export class FormApiError extends Error {
  code: string
  fields: Record<string, string>
  constructor(payload: ApiErrorPayload['error']) {
    super(payload.message)
    this.code = payload.code
    this.fields = payload.fields ?? {}
  }
}

function extractError(err: unknown): FormApiError {
  const data = (err as { data?: { data?: ApiErrorPayload } })?.data
  const payload = data?.data
  if (payload && payload.success === false) {
    return new FormApiError(payload.error)
  }
  return new FormApiError({ code: 'INTERNAL_ERROR', message: 'common.error' })
}

export function useAuth() {
  const user = useState<AuthUser | null>('auth-user', () => null)
  const initialized = useState<boolean>('auth-initialized', () => false)

  /** Sessiya cookie-sinə əsasən cari istifadəçini yükləyir (SSR daxil). */
  async function init() {
    if (initialized.value) return
    const requestFetch = useRequestFetch()
    try {
      const res =
        await requestFetch<ApiSuccess<AuthUser | null>>('/api/auth/me')
      user.value = res.data
    } catch {
      user.value = null
    }
    initialized.value = true
  }

  async function login(email: string, password: string) {
    try {
      const res = await $fetch<ApiSuccess<AuthUser>>('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      })
      user.value = res.data
    } catch (err) {
      throw extractError(err)
    }
  }

  async function register(input: {
    name: string
    email: string
    password: string
    passwordConfirm: string
  }) {
    try {
      const res = await $fetch<ApiSuccess<AuthUser>>('/api/auth/register', {
        method: 'POST',
        body: input,
      })
      user.value = res.data
    } catch (err) {
      throw extractError(err)
    }
  }

  async function logout() {
    await $fetch('/api/auth/logout', { method: 'POST' }).catch(() => {})
    user.value = null
    await navigateTo('/login')
  }

  return { user, init, login, register, logout, extractError }
}
