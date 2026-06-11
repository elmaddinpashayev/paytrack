/** Yalnız daxil olmuş istifadəçilər üçün səhifələr. */
export default defineNuxtRouteMiddleware((to) => {
  const { user } = useAuth()
  if (!user.value) {
    // Yalnız daxili yollara redirect icazəlidir (open redirect müdafiəsi)
    const redirect =
      to.fullPath.startsWith('/') && !to.fullPath.startsWith('//')
        ? to.fullPath
        : '/app'
    return navigateTo({ path: '/login', query: { redirect } })
  }
})
