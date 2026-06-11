import { toAuthUser } from '../../utils/session'
import { apiSuccess } from '../../utils/apiHelpers'

/** Cari istifadəçini qaytarır; daxil olmayıbsa data null olur. */
export default defineEventHandler((event) => {
  const auth = event.context.auth
  return apiSuccess(auth ? toAuthUser(auth.user) : null)
})
