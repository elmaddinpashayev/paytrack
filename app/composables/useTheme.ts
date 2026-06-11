import type { ThemeOption } from '#shared/utils/permissions'

const THEME_COOKIE = 'paytrack_theme'

function isTheme(v: unknown): v is ThemeOption {
  return v === 'LIGHT' || v === 'DARK' || v === 'SYSTEM'
}

/** Açıq / qaranlıq / sistemə uyğun tema idarəetməsi. */
export function useTheme() {
  const cookie = useCookie<string>(THEME_COOKIE, {
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
  })
  const theme = useState<ThemeOption>('theme', () =>
    isTheme(cookie.value) ? cookie.value : 'SYSTEM',
  )

  function apply(value: ThemeOption) {
    if (!import.meta.client) return
    const prefersDark = window.matchMedia(
      '(prefers-color-scheme: dark)',
    ).matches
    const dark = value === 'DARK' || (value === 'SYSTEM' && prefersDark)
    document.documentElement.classList.toggle('dark', dark)
  }

  async function setTheme(value: ThemeOption, persistToServer = false) {
    theme.value = value
    cookie.value = value
    apply(value)
    if (persistToServer) {
      await $fetch('/api/profile/theme', {
        method: 'PUT',
        body: { theme: value },
      }).catch(() => {})
    }
  }

  return { theme, setTheme, apply }
}
