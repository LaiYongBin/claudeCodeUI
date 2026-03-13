import { defineStore } from 'pinia'
import { ref } from 'vue'

const STORAGE_KEY = 'claude-code-ui:auth'

export const useAuthStore = defineStore('auth', () => {
  const isAuthenticated = ref(false)
  const token = ref<string | null>(null)
  const baseUrl = ref<string>('https://api.anthropic.com')
  const loginMethod = ref<'env' | 'oauth' | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // 检测环境变量认证
  async function detectEnvAuth(): Promise<boolean> {
    try {
      isLoading.value = true
      error.value = null

      // Web 端：调用后端 API 检测环境变量
      const response = await fetch('/api/auth/env-check')
      if (response.ok) {
        const data = await response.json()
        if (data.authenticated) {
          isAuthenticated.value = true
          loginMethod.value = 'env'
          if (data.baseUrl) {
            baseUrl.value = data.baseUrl
          }
          saveToStorage()
          return true
        }
      }
      return false
    } catch {
      // 网络请求失败，可能不在 Web 环境，返回 false
      return false
    } finally {
      isLoading.value = false
    }
  }

  // OAuth 登录（调用 claude 命令行 /login）
  async function loginWithClaude(): Promise<void> {
    try {
      isLoading.value = true
      error.value = null

      const response = await fetch('/api/auth/oauth', { method: 'POST' })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.message ?? '登录失败，请重试')
      }

      const data = await response.json()
      if (data.authenticated) {
        isAuthenticated.value = true
        loginMethod.value = 'oauth'
        if (data.token) {
          token.value = data.token
        }
        if (data.baseUrl) {
          baseUrl.value = data.baseUrl
        }
        saveToStorage()
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : '登录失败，请重试'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  // 从 localStorage 恢复
  function loadFromStorage(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const stored = JSON.parse(raw)
      if (stored.isAuthenticated) {
        isAuthenticated.value = stored.isAuthenticated ?? false
        token.value = stored.token ?? null
        baseUrl.value = stored.baseUrl ?? 'https://api.anthropic.com'
        loginMethod.value = stored.loginMethod ?? null
      }
    } catch {
      // 解析失败，忽略
    }
  }

  function saveToStorage(): void {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          isAuthenticated: isAuthenticated.value,
          token: token.value,
          baseUrl: baseUrl.value,
          loginMethod: loginMethod.value,
        }),
      )
    } catch {
      // 存储失败，忽略
    }
  }

  function clearStorage(): void {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // 忽略
    }
  }

  // 清除认证（注销）
  function logout(): void {
    token.value = null
    loginMethod.value = null
    isAuthenticated.value = false
    error.value = null
    clearStorage()
  }

  // Token 失效处理（被 HTTP 拦截器调用）
  function handleTokenExpiry(): void {
    logout()
    // 触发重新登录（路由守卫会重定向到 /login）
  }

  return {
    isAuthenticated,
    token,
    baseUrl,
    loginMethod,
    isLoading,
    error,
    detectEnvAuth,
    loginWithClaude,
    loadFromStorage,
    saveToStorage,
    logout,
    handleTokenExpiry,
  }
})
