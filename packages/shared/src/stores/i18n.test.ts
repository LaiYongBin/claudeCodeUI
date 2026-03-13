import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { injectLanguageInstruction, getLanguageName, stripLanguageInstruction } from '../utils/language-injector'

// Mock vue-i18n
vi.mock('vue-i18n', () => ({
  useI18n: vi.fn(() => ({ locale: { value: 'en-US' } })),
}))

// Mock loadLocale
vi.mock('../locales', async (importOriginal) => {
  const original = await importOriginal<typeof import('../locales')>()
  return {
    ...original,
    loadLocale: vi.fn().mockResolvedValue(undefined),
    SUPPORTED_LOCALES: [
      { code: 'en-US', name: 'English', nativeName: 'English' },
      { code: 'zh-CN', name: 'Chinese Simplified', nativeName: '简体中文' },
      { code: 'zh-TW', name: 'Chinese Traditional', nativeName: '繁體中文' },
      { code: 'ja-JP', name: 'Japanese', nativeName: '日本語' },
      { code: 'ko-KR', name: 'Korean', nativeName: '한국어' },
    ],
  }
})

describe('useI18nStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    vi.clearAllMocks()
  })

  afterEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  describe('detectSystemLocale', () => {
    it('navigator.language 为 zh-CN 时返回 zh-CN', async () => {
      Object.defineProperty(navigator, 'language', {
        value: 'zh-CN',
        configurable: true,
      })

      const { useI18nStore } = await import('./i18n')
      const store = useI18nStore()
      const result = store.detectSystemLocale()
      expect(result).toBe('zh-CN')
    })

    it('navigator.language 为 ja 时返回 ja-JP', async () => {
      Object.defineProperty(navigator, 'language', {
        value: 'ja',
        configurable: true,
      })

      const { useI18nStore } = await import('./i18n')
      const store = useI18nStore()
      const result = store.detectSystemLocale()
      expect(result).toBe('ja-JP')
    })

    it('未知语言时返回 en-US', async () => {
      Object.defineProperty(navigator, 'language', {
        value: 'fr-FR',
        configurable: true,
      })

      const { useI18nStore } = await import('./i18n')
      const store = useI18nStore()
      const result = store.detectSystemLocale()
      expect(result).toBe('en-US')
    })

    it('navigator.language 为 en-US 时返回 en-US', async () => {
      Object.defineProperty(navigator, 'language', {
        value: 'en-US',
        configurable: true,
      })

      const { useI18nStore } = await import('./i18n')
      const store = useI18nStore()
      const result = store.detectSystemLocale()
      expect(result).toBe('en-US')
    })
  })

  describe('setLocale 懒加载', () => {
    it('setLocale 应调用 loadLocale', async () => {
      const { loadLocale } = await import('../locales')
      const { useI18nStore } = await import('./i18n')
      const store = useI18nStore()

      await store.setLocale('zh-CN')

      expect(loadLocale).toHaveBeenCalledWith('zh-CN')
    })

    it('setLocale 更新 locale ref', async () => {
      const { useI18nStore } = await import('./i18n')
      const store = useI18nStore()

      await store.setLocale('ja-JP')

      expect(store.locale).toBe('ja-JP')
    })

    it('setLocale 保存到 localStorage', async () => {
      const { useI18nStore } = await import('./i18n')
      const store = useI18nStore()

      await store.setLocale('ko-KR')

      expect(localStorage.getItem('claude-code-ui:locale')).toBe('ko-KR')
    })
  })

  describe('持久化', () => {
    it('loadFromStorage 从 localStorage 加载已保存的语言', async () => {
      localStorage.setItem('claude-code-ui:locale', 'zh-TW')

      const { useI18nStore } = await import('./i18n')
      const store = useI18nStore()
      store.loadFromStorage()

      expect(store.locale).toBe('zh-TW')
    })

    it('localStorage 中无效语言时不更新 locale', async () => {
      localStorage.setItem('claude-code-ui:locale', 'invalid-lang')

      const { useI18nStore } = await import('./i18n')
      const store = useI18nStore()
      const beforeLocale = store.locale
      store.loadFromStorage()

      // 无效语言不应改变当前 locale
      expect(store.locale).toBe(beforeLocale)
    })

    it('saveToStorage 将 locale 保存到 localStorage', async () => {
      const { useI18nStore } = await import('./i18n')
      const store = useI18nStore()
      store.locale = 'zh-CN'
      store.saveToStorage()

      expect(localStorage.getItem('claude-code-ui:locale')).toBe('zh-CN')
    })
  })
})

describe('language-injector', () => {
  describe('injectLanguageInstruction', () => {
    it('非英文语言应注入语言指令', () => {
      const result = injectLanguageInstruction('帮我写代码', 'zh-CN')
      expect(result).toContain('[请用简体中文回复所有描述性文本和说明。代码保持原语言。]')
      expect(result).toContain('帮我写代码')
    })

    it('英文不注入语言指令（返回原消息）', () => {
      const msg = 'Help me write code'
      const result = injectLanguageInstruction(msg, 'en-US')
      expect(result).toBe(msg)
    })

    it('注入指令格式：指令 + 两个换行 + 原消息', () => {
      const result = injectLanguageInstruction('test message', 'zh-CN')
      expect(result).toMatch(
        /^\[请用简体中文回复所有描述性文本和说明。代码保持原语言。\]\n\ntest message$/,
      )
    })

    it('日文注入正确语言名', () => {
      const result = injectLanguageInstruction('コードを書いて', 'ja-JP')
      expect(result).toContain('[请用日本語回复所有描述性文本和说明。代码保持原语言。]')
    })

    it('韩文注入正确语言名', () => {
      const result = injectLanguageInstruction('코드 작성해줘', 'ko-KR')
      expect(result).toContain('[请用한국어回复所有描述性文本和说明。代码保持原语言。]')
    })

    it('未知语言使用语言代码作为名称', () => {
      const result = injectLanguageInstruction('test', 'fr-FR')
      expect(result).toContain('[请用fr-FR回复所有描述性文本和说明。代码保持原语言。]')
    })
  })

  describe('getLanguageName', () => {
    it('zh-CN 返回 简体中文', () => {
      expect(getLanguageName('zh-CN')).toBe('简体中文')
    })

    it('en-US 返回 English', () => {
      expect(getLanguageName('en-US')).toBe('English')
    })

    it('未知语言代码返回原 locale 字符串', () => {
      expect(getLanguageName('fr-FR')).toBe('fr-FR')
    })
  })

  describe('stripLanguageInstruction', () => {
    it('移除已注入的语言指令', () => {
      const withInstruction = '[请用简体中文回复所有描述性文本和说明。代码保持原语言。]\n\n原始消息'
      expect(stripLanguageInstruction(withInstruction)).toBe('原始消息')
    })

    it('无语言指令时返回原消息', () => {
      const msg = '普通消息'
      expect(stripLanguageInstruction(msg)).toBe(msg)
    })
  })
})
