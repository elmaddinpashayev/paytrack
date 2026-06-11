import { ERROR_CODES } from '#shared/utils/api'
import { apiError } from '../utils/apiHelpers'

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

/**
 * CSRF müdafiəsi: state dəyişən API request-lərində Origin başlığı
 * tətbiqin öz mənbəyi ilə üst-üstə düşməlidir. SameSite=Lax cookie ilə
 * birlikdə cross-site form göndərişlərinin qarşısını alır.
 */
export default defineEventHandler((event) => {
  if (!event.path.startsWith('/api/')) return
  if (SAFE_METHODS.has(event.method)) return

  const origin = getHeader(event, 'origin')
  // Origin olmayan request-lər (server-server, eyni mənşəli köhnə brauzer
  // GET-ləri) cookie əsaslı CSRF üçün risk daşımır; brauzer fetch-ləri
  // Origin göndərir.
  if (!origin) return

  const host = getHeader(event, 'host')
  let originHost: string
  try {
    originHost = new URL(origin).host
  } catch {
    apiError(403, ERROR_CODES.FORBIDDEN, 'errors.forbidden')
  }

  if (originHost !== host) {
    apiError(403, ERROR_CODES.FORBIDDEN, 'errors.forbidden')
  }
})
