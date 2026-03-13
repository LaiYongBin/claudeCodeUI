import { createI18n, type I18n } from 'vue-i18n'
import type { Plugin } from 'vue'
import enUS from './en-US'

// 已加载的语言包缓存
const loadedLocales = new Set<string>(['en-US'])

// i18n 全局实例（模块级单例）
let i18nInstance: I18n | null = null

export function setupI18n(): Plugin {
  const i18n = createI18n({
    legacy: false,
    locale: 'en-US',
    fallbackLocale: 'en-US',
    // 只内联英文，其他语言懒加载
    messages: { 'en-US': enUS },
  })

  i18nInstance = i18n as unknown as I18n
  return i18n as unknown as Plugin
}

export function getI18nInstance(): I18n {
  if (!i18nInstance) {
    throw new Error('i18n not initialized. Call setupI18n() first.')
  }
  return i18nInstance
}

export async function loadLocale(locale: string): Promise<void> {
  // 如果已加载，直接跳过
  if (loadedLocales.has(locale)) return

  // 动态 import() 加载语言包
  let messages: Record<string, unknown>

  try {
    const module = await importLocale(locale)
    messages = module.default as Record<string, unknown>
  } catch {
    console.warn(`[i18n] Failed to load locale: ${locale}, falling back to en-US`)
    return
  }

  // 将语言包注入 vue-i18n 实例
  if (i18nInstance) {
    const composer = i18nInstance.global
    // 类型断言：vue-i18n composer 提供 setLocaleMessage
    ;(composer as unknown as {
      setLocaleMessage: (locale: string, messages: Record<string, unknown>) => void
    }).setLocaleMessage(locale, messages)
  }

  loadedLocales.add(locale)
}

// 动态导入各语言包
async function importLocale(locale: string): Promise<{ default: Record<string, unknown> }> {
  switch (locale) {
    case 'zh-CN':
      return import('./zh-CN') as Promise<{ default: Record<string, unknown> }>
    case 'zh-TW':
      return import('./zh-TW') as Promise<{ default: Record<string, unknown> }>
    case 'en-US':
      return import('./en-US') as Promise<{ default: Record<string, unknown> }>
    case 'ja-JP':
      return import('./ja-JP') as Promise<{ default: Record<string, unknown> }>
    case 'ko-KR':
      return import('./ko-KR') as Promise<{ default: Record<string, unknown> }>
    default:
      throw new Error(`Unknown locale: ${locale}`)
  }
}

export type SupportedLocale = 'zh-CN' | 'zh-TW' | 'en-US' | 'ja-JP' | 'ko-KR'

export const SUPPORTED_LOCALES: { code: SupportedLocale; name: string; nativeName: string }[] = [
  { code: 'en-US', name: 'English', nativeName: 'English' },
  { code: 'zh-CN', name: 'Chinese Simplified', nativeName: '简体中文' },
  { code: 'zh-TW', name: 'Chinese Traditional', nativeName: '繁體中文' },
  { code: 'ja-JP', name: 'Japanese', nativeName: '日本語' },
  { code: 'ko-KR', name: 'Korean', nativeName: '한국어' },
]
