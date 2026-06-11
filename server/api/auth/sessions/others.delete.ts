import { destroyOtherSessions } from '../../../utils/session'
import { apiSuccess, requireAuth } from '../../../utils/apiHelpers'

/** Cari sessiyadan başqa bütün sessiyaları bağlayır. */
export default defineEventHandler(async (event) => {
  const auth = requireAuth(event)
  await destroyOtherSessions(auth.user.id, auth.session.id)
  return apiSuccess({ closed: true })
})
