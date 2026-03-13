import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useThemeStore } from './theme'

describe('useThemeStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    // 清除 localStorage mock
    localStorage.clear()
    // 重置 document.documentElement 属性
    document.documentElement.removeAttribute('data-theme')
    document.documentElement.removeAttribute('data-layout')
  })

  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  describe('默认值', () => {
    it('默认主题为 dark-pro', () => {
      const store = useThemeStore()
      expect(store.theme).toBe('dark-pro')
    })

    it('默认布局为 classic', () => {
      const store = useThemeStore()
      expect(store.layout).toBe('classic')
    })

    it('默认不跟随系统主题', () => {
      const store = useThemeStore()
      expect(store.followSystem).toBe(false)
    })
  })

  describe('applyTheme', () => {
    it('applyTheme 更新 theme ref', () => {
      const store = useThemeStore()
      store.applyTheme('nord')
      expect(store.theme).toBe('nord')
    })

    it('applyTheme 更新 document.documentElement 的 data-theme 属性', () => {
      const store = useThemeStore()
      store.applyTheme('catppuccin')
      expect(document.documentElement.getAttribute('data-theme')).toBe('catppuccin')
    })

    it('applyTheme 可以切换到所有可用主题', () => {
      const store = useThemeStore()
      const themes = ['dark-pro', 'light-clean', 'nord', 'solarized-dark', 'catppuccin'] as const

      for (const t of themes) {
        store.applyTheme(t)
        expect(store.theme).toBe(t)
        expect(document.documentElement.getAttribute('data-theme')).toBe(t)
      }
    })

    it('applyTheme 保存到 localStorage', () => {
      const store = useThemeStore()
      store.applyTheme('solarized-dark')
      expect(localStorage.getItem('claude-code-ui:theme')).toBe('solarized-dark')
    })
  })

  describe('applyLayout', () => {
    it('applyLayout 更新 layout ref', () => {
      const store = useThemeStore()
      store.applyLayout('compact')
      expect(store.layout).toBe('compact')
    })

    it('applyLayout 更新 document.documentElement 的 data-layout 属性', () => {
      const store = useThemeStore()
      store.applyLayout('zen')
      expect(document.documentElement.getAttribute('data-layout')).toBe('zen')
    })

    it('applyLayout 保存到 localStorage', () => {
      const store = useThemeStore()
      store.applyLayout('compact')
      expect(localStorage.getItem('claude-code-ui:layout')).toBe('compact')
    })
  })

  describe('持久化', () => {
    it('loadFromStorage 从 localStorage 加载已保存的主题', () => {
      localStorage.setItem('claude-code-ui:theme', 'nord')
      localStorage.setItem('claude-code-ui:layout', 'zen')
      localStorage.setItem('claude-code-ui:follow-system', 'false')

      const store = useThemeStore()
      store.loadFromStorage()

      expect(store.theme).toBe('nord')
      expect(store.layout).toBe('zen')
    })

    it('localStorage 中无效主题时使用默认值 dark-pro', () => {
      localStorage.setItem('claude-code-ui:theme', 'invalid-theme')

      const store = useThemeStore()
      store.loadFromStorage()

      expect(store.theme).toBe('dark-pro')
    })

    it('localStorage 中无效布局时使用默认值 classic', () => {
      localStorage.setItem('claude-code-ui:layout', 'invalid-layout')

      const store = useThemeStore()
      store.loadFromStorage()

      expect(store.layout).toBe('classic')
    })

    it('saveToStorage 将当前状态保存到 localStorage', () => {
      const store = useThemeStore()
      store.applyTheme('light-clean')
      store.applyLayout('compact')
      store.saveToStorage()

      expect(localStorage.getItem('claude-code-ui:theme')).toBe('light-clean')
      expect(localStorage.getItem('claude-code-ui:layout')).toBe('compact')
    })
  })

  describe('系统主题跟随', () => {
    it('followSystem 为 true 时，loadFromStorage 使用系统主题', () => {
      localStorage.setItem('claude-code-ui:follow-system', 'true')
      // 系统暗色模式 mock 在 test/setup.ts 中已返回 false（浅色）
      // 所以期望 light-clean

      const store = useThemeStore()
      store.loadFromStorage()

      expect(store.followSystem).toBe(true)
      // 系统为浅色（matchMedia mock 返回 false）
      expect(store.theme).toBe('light-clean')
    })

    it('getSystemTheme 在 matchMedia 返回 false 时返回 light-clean', () => {
      const store = useThemeStore()
      // setup.ts 中 matchMedia 返回 matches: false
      expect(store.getSystemTheme()).toBe('light-clean')
    })

    it('setupSystemThemeWatcher 监听 matchMedia change 事件', () => {
      const addEventListenerMock = vi.fn()
      const mockMediaQuery = {
        matches: false,
        media: '(prefers-color-scheme: dark)',
        onchange: null,
        addEventListener: addEventListenerMock,
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(() => false),
      }
      vi.spyOn(window, 'matchMedia').mockReturnValue(mockMediaQuery as unknown as MediaQueryList)

      const store = useThemeStore()
      store.setupSystemThemeWatcher()

      expect(addEventListenerMock).toHaveBeenCalledWith('change', expect.any(Function))
    })
  })
})
