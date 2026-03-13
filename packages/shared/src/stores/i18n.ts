import { ref } from 'vue'
import { defineStore } from 'pinia'
import { loadLocale, getI18nInstance, type SupportedLocale, SUPPORTED_LOCALES } from '../locales'

const STORAGE_KEY_LOCALE = 'claude-code-ui:locale'

// 检测系统语言
function detectSystemLocale(): string {
  if (typeof navigator === 'undefined') return 'en-US'

  const lang = navigator.language ?? 'en-US'

  // 精确匹配
  const supported = SUPPORTED_LOCALES.map((l) => l.code)
  if (supported.includes(lang as SupportedLocale)) {
    return lang
  }

  // 前缀匹配（如 zh-HK -> zh-TW，ja -> ja-JP）
  const prefix = lang.split('-')[0]
  const prefixMap: Record<string, string> = {
    zh: 'zh-CN',
    en: 'en-US',
    ja: 'ja-JP',
    ko: 'ko-KR',
  }

  if (prefix in prefixMap) {
    return prefixMap[prefix]
  }

  return 'en-US'
}

export const useI18nStore = defineStore('i18n', () => {
  const locale = ref(detectSystemLocale())

  async function setLocale(newLocale: string): Promise<void> {
    // 懒加载语言包
    await loadLocale(newLocale)

    locale.value = newLocale

    // 同步到 vue-i18n 全局实例
    try {
      const i18n = getI18nInstance()
      ;(i18n.global as { locale: { value: string } }).locale.value = newLocale
    } catch {
      // i18n 尚未初始化，忽略
    }

    saveToStorage()
  }

  function loadFromStorage(): void {
    if (typeof localStorage === 'undefined') return
    const saved = localStorage.getItem(STORAGE_KEY_LOCALE)
    if (saved) {
      const supported = SUPPORTED_LOCALES.map((l) => l.code as string)
      if (supported.includes(saved)) {
        locale.value = saved
        // 异步加载语言包并同步 i18n 实例
        void setLocale(saved)
      }
    }
  }

  function saveToStorage(): void {
    if (typeof localStorage === 'undefined') return
    localStorage.setItem(STORAGE_KEY_LOCALE, locale.value)
  }

  // 初始化时从 localStorage 加载
  loadFromStorage()

  return {
    locale,
    setLocale,
    loadFromStorage,
    saveToStorage,
    detectSystemLocale: () => detectSystemLocale(),
  }
})
