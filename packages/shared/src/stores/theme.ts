import { ref, watch } from 'vue'
import { defineStore } from 'pinia'

export type ThemeName = 'dark-pro' | 'light-clean' | 'nord' | 'solarized-dark' | 'catppuccin'
export type LayoutName = 'classic' | 'compact' | 'zen'

const STORAGE_KEY_THEME = 'claude-code-ui:theme'
const STORAGE_KEY_LAYOUT = 'claude-code-ui:layout'
const STORAGE_KEY_FOLLOW_SYSTEM = 'claude-code-ui:follow-system'

const VALID_THEMES: ThemeName[] = ['dark-pro', 'light-clean', 'nord', 'solarized-dark', 'catppuccin']
const VALID_LAYOUTS: LayoutName[] = ['classic', 'compact', 'zen']

export const useThemeStore = defineStore('theme', () => {
  const theme = ref<ThemeName>('dark-pro')
  const layout = ref<LayoutName>('classic')
  const followSystem = ref(false)

  // 应用主题：更新 document.documentElement 的 data-theme 属性
  function applyTheme(t: ThemeName): void {
    theme.value = t
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', t)
    }
    saveToStorage()
  }

  // 应用布局
  function applyLayout(l: LayoutName): void {
    layout.value = l
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-layout', l)
    }
    saveToStorage()
  }

  // 根据系统 prefers-color-scheme 决定使用的主题
  function getSystemTheme(): ThemeName {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark-pro'
    }
    return 'light-clean'
  }

  // 持久化：从 localStorage 加载
  function loadFromStorage(): void {
    if (typeof localStorage === 'undefined') return

    const savedTheme = localStorage.getItem(STORAGE_KEY_THEME) as ThemeName | null
    const savedLayout = localStorage.getItem(STORAGE_KEY_LAYOUT) as LayoutName | null
    const savedFollowSystem = localStorage.getItem(STORAGE_KEY_FOLLOW_SYSTEM)

    if (savedFollowSystem !== null) {
      followSystem.value = savedFollowSystem === 'true'
    }

    if (followSystem.value) {
      applyTheme(getSystemTheme())
    } else if (savedTheme && VALID_THEMES.includes(savedTheme)) {
      applyTheme(savedTheme)
    } else {
      applyTheme('dark-pro')
    }

    if (savedLayout && VALID_LAYOUTS.includes(savedLayout)) {
      applyLayout(savedLayout)
    } else {
      applyLayout('classic')
    }
  }

  // 持久化：保存到 localStorage
  function saveToStorage(): void {
    if (typeof localStorage === 'undefined') return
    localStorage.setItem(STORAGE_KEY_THEME, theme.value)
    localStorage.setItem(STORAGE_KEY_LAYOUT, layout.value)
    localStorage.setItem(STORAGE_KEY_FOLLOW_SYSTEM, String(followSystem.value))
  }

  // 系统主题检测（prefers-color-scheme）
  let systemThemeCleanup: (() => void) | null = null

  function setupSystemThemeWatcher(): void {
    if (typeof window === 'undefined' || !window.matchMedia) return

    // 清除旧监听
    systemThemeCleanup?.()

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

    const handler = () => {
      if (followSystem.value) {
        applyTheme(getSystemTheme())
      }
    }

    mediaQuery.addEventListener('change', handler)

    systemThemeCleanup = () => {
      mediaQuery.removeEventListener('change', handler)
    }
  }

  // 监听 followSystem 变化，自动应用或注销系统主题跟随
  watch(followSystem, (val) => {
    if (val) {
      setupSystemThemeWatcher()
      applyTheme(getSystemTheme())
    } else {
      systemThemeCleanup?.()
      systemThemeCleanup = null
    }
    saveToStorage()
  })

  // 初始化时加载持久化配置
  loadFromStorage()

  return {
    theme,
    layout,
    followSystem,
    applyTheme,
    applyLayout,
    loadFromStorage,
    saveToStorage,
    setupSystemThemeWatcher,
    getSystemTheme,
  }
})
