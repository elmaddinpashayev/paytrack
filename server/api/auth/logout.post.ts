import { destroySession } from '../../utils/session'
import { apiSuccess } from '../../utils/apiHelpers'

export default defineEventHandler(async (event) => {
  const auth = event.context.auth
  if (auth) {
    await destroySession(event, auth.session.id)
  }
  return apiSuccess({ loggedOut: true })
})
