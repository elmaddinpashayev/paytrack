import { isAdmin } from '#shared/utils/permissions'

/** Yalnız aktiv ADMIN rolu üçün səhifələr. */
export default defineNuxtRouteMiddleware(() => {
  const { user } = useAuth()
  if (!user.value) {
    return navigateTo({ path: '/login', query: { redirect: '/admin' } })
  }
  if (!isAdmin(user.value)) {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
  }
})
