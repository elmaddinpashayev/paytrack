import {
  DEFAULT_LOCALE,
  translate,
  type LocaleCode,
  type TranslationKey,
} from '#shared/i18n'

/**
 * Tərcümə composable-ı. İstifadəçiyə görünən bütün mətnlər
 * lokalizasiya lüğətlərindən gəlir, komponentlərdə hardcode edilmir.
 */
export function useT() {
  const { user } = useAuth()
  const locale = computed<LocaleCode>(() => {
    const code = user.value?.preference.locale
    return code === 'az' ? code : DEFAULT_LOCALE
  })

  function t(key: TranslationKey): string {
    return translate(locale.value, key)
  }

  return { t, locale }
}
