import { az, type Dictionary } from './az'

export type LocaleCode = 'az'

export const DEFAULT_LOCALE: LocaleCode = 'az'

// Gələcəkdə: en, ru lüğətləri buraya əlavə olunur
export const dictionaries: Record<LocaleCode, Dictionary> = {
  az,
}

type Paths<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string
    ? `${P}${K}`
    : Paths<T[K], `${P}${K}.`>
}[keyof T & string]

export type TranslationKey = Paths<Dictionary>

/**
 * Lüğətdən tərcüməni qaytarır. Açar tapılmadıqda açarın özünü qaytarır
 * ki, çatışmayan tərcümə interfeysdə dərhal görünsün.
 */
export function translate(locale: LocaleCode, key: TranslationKey): string {
  const dict = dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE]
  let node: unknown = dict
  for (const part of key.split('.')) {
    if (typeof node !== 'object' || node === null) return key
    node = (node as Record<string, unknown>)[part]
  }
  return typeof node === 'string' ? node : key
}
