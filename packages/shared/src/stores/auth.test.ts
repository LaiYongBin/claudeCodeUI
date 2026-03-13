import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAuthStore } from './auth'

describe('useAuthStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('初始状态正确', () => {
    const store = useAuthStore()
    expect(store.isAuthenticated).toBe(false)
    expect(store.token).toBeNull()
    expect(store.baseUrl).toBe('https://api.anthropic.com')
    expect(store.loginMethod).toBeNull()
    expect(store.isLoading).toBe(false)
    expect(store.error).toBeNull()
  })

  describe('detectEnvAuth', () => {
    it('当 API 返回 authenticated=true 时设置认证状态', async () => {
      global.fetch = vi.fn().mockResolvedValueOnce({
        ok: true,
        json: async () => ({ authenticated: true, baseUrl: 'https://custom.api.com' }),
      } as Response)

      const store = useAuthStore()
      const result = await store.detectEnvAuth()

      expect(result).toBe(true)
      expect(store.isAuthenticated).toBe(true)
      expect(store.loginMethod).toBe('env')
      expect(store.baseUrl).toBe('https://custom.api.com')
    })

    it('当 API 返回 authenticated=false 时不设置认证状态', async () => {
      global.fetch = vi.fn().mockResolvedValueOnce({
        ok: true,
        json: async () => ({ authenticated: false }),
      } as Response)

      const store = useAuthStore()
      const result = await store.detectEnvAuth()

      expect(result).toBe(false)
      expect(store.isAuthenticated).toBe(false)
    })

    it('当网络请求失败时返回 false', async () => {
      global.fetch = vi.fn().mockRejectedValueOnce(new Error('Network error'))

      const store = useAuthStore()
      const result = await store.detectEnvAuth()

      expect(result).toBe(false)
      expect(store.isAuthenticated).toBe(false)
    })

    it('detectEnvAuth 完成后 isLoading 恢复为 false', async () => {
      global.fetch = vi.fn().mockResolvedValueOnce({
        ok: true,
        json: async () => ({ authenticated: false }),
      } as Response)

      const store = useAuthStore()
      await store.detectEnvAuth()

      expect(store.isLoading).toBe(false)
    })
  })

  describe('logout', () => {
    it('清除所有认证状态', () => {
      const store = useAuthStore()
      store.isAuthenticated = true
      store.token = 'test-token'
      store.loginMethod = 'oauth'

      store.logout()

      expect(store.isAuthenticated).toBe(false)
      expect(store.token).toBeNull()
      expect(store.loginMethod).toBeNull()
    })

    it('清除 localStorage 中的认证数据', () => {
      localStorage.setItem('claude-code-ui:auth', JSON.stringify({ isAuthenticated: true }))

      const store = useAuthStore()
      store.logout()

      expect(localStorage.getItem('claude-code-ui:auth')).toBeNull()
    })
  })

  describe('handleTokenExpiry', () => {
    it('调用后清除认证状态', () => {
      const store = useAuthStore()
      store.isAuthenticated = true
      store.token = 'expired-token'
      store.loginMethod = 'env'

      store.handleTokenExpiry()

      expect(store.isAuthenticated).toBe(false)
      expect(store.token).toBeNull()
      expect(store.loginMethod).toBeNull()
    })
  })

  describe('loadFromStorage / saveToStorage', () => {
    it('保存并恢复认证状态', () => {
      const store = useAuthStore()
      store.isAuthenticated = true
      store.token = 'saved-token'
      store.loginMethod = 'oauth'
      store.baseUrl = 'https://custom.example.com'
      store.saveToStorage()

      // 创建新的 store 实例并从 storage 加载
      setActivePinia(createPinia())
      const newStore = useAuthStore()
      newStore.loadFromStorage()

      expect(newStore.isAuthenticated).toBe(true)
      expect(newStore.token).toBe('saved-token')
      expect(newStore.loginMethod).toBe('oauth')
      expect(newStore.baseUrl).toBe('https://custom.example.com')
    })

    it('当 storage 数据损坏时不抛出错误', () => {
      localStorage.setItem('claude-code-ui:auth', 'invalid-json')

      const store = useAuthStore()
      expect(() => store.loadFromStorage()).not.toThrow()
    })
  })
})
