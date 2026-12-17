import { createI18n } from 'vue-i18n'
import uk from '@/locales/uk.json'
import en from '@/locales/en.json'

export type AppLocale = 'uk' | 'en'

const STORAGE_KEY = 'locale'

function getInitialLocale(): AppLocale {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === 'uk' || saved === 'en') return saved

  const browser = navigator.language.toLowerCase()
  if (browser.startsWith('uk')) return 'uk'

  return 'en'
}

export const i18n = createI18n({
  legacy: false,
  locale: getInitialLocale(),
  fallbackLocale: 'uk',
  messages: { uk, en },
})

export function setAppLocale(locale: AppLocale) {
  i18n.global.locale.value = locale
  localStorage.setItem(STORAGE_KEY, locale)
  document.documentElement.lang = locale
}

document.documentElement.lang = getInitialLocale()