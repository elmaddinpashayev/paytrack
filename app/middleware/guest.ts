/** Daxil olmuş istifadəçi login/register səhifələrinə yönləndirilmir. */
export default defineNuxtRouteMiddleware(() => {
  const { user } = useAuth()
  if (user.value) {
    return navigateTo('/app')
  }
})
