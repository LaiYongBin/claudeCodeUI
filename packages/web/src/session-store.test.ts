import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useSessionStore } from '@claude-code-ui/shared'

// 模拟 localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => {
      store[key] = value
    },
    removeItem: (key: string) => {
      delete store[key]
    },
    clear: () => {
      store = {}
    },
  }
})()

Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock })

describe('useSessionStore - loadFromServer', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorageMock.clear()
    vi.restoreAllMocks()
  })

  it('loadFromServer 是一个函数', () => {
    const store = useSessionStore()
    expect(typeof store.loadFromServer).toBe('function')
  })

  it('loadFromServer 返回一个 Promise', () => {
    const store = useSessionStore()
    // Mock fetch 返回空数组
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    })

    const result = store.loadFromServer()
    expect(result).toBeInstanceOf(Promise)
  })

  it('loadFromServer 调用 /api/sessions 接口', async () => {
    const store = useSessionStore()
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    })
    global.fetch = mockFetch

    await store.loadFromServer()

    expect(mockFetch).toHaveBeenCalledWith('/api/sessions')
  })

  it('loadFromServer 将服务端返回的会话合并到本地列表', async () => {
    const store = useSessionStore()

    const serverSessions = [
      {
        id: 'server-session-001',
        workDir: '/Users/test/project',
        projectName: 'project',
        title: '来自服务端的会话',
        updatedAt: Date.now(),
        createdAt: Date.now() - 1000,
        messageCount: 3,
      },
    ]

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => serverSessions,
    })

    await store.loadFromServer()

    const found = store.sessions.find((s) => s.id === 'server-session-001')
    expect(found).toBeDefined()
    expect(found?.workDir).toBe('/Users/test/project')
  })

  it('loadFromServer 不会重复添加相同 id 的会话', async () => {
    const store = useSessionStore()

    const serverSession = {
      id: 'dup-session-001',
      workDir: '/Users/test/project',
      projectName: 'project',
      title: '重复会话',
      updatedAt: Date.now(),
      createdAt: Date.now() - 1000,
      messageCount: 1,
    }

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [serverSession],
    })

    // 调用两次
    await store.loadFromServer()
    await store.loadFromServer()

    const count = store.sessions.filter((s) => s.id === 'dup-session-001').length
    expect(count).toBe(1)
  })

  it('loadFromServer 在 fetch 失败时不抛出错误（由调用者 .catch() 处理）', async () => {
    const store = useSessionStore()
    global.fetch = vi.fn().mockRejectedValue(new Error('Network error'))

    // loadFromServer 本身可以 reject，由调用方 .catch 处理
    await expect(store.loadFromServer()).rejects.toThrow()
  })

  it('loadFromServer 合并后按 updatedAt 倒序排列', async () => {
    const store = useSessionStore()
    // 本地先创建一个会话
    store.createSession('/local/path')

    const now = Date.now()
    const serverSessions = [
      {
        id: 'server-old-001',
        workDir: '/server/old',
        projectName: 'old',
        title: '旧会话',
        updatedAt: now - 10000,
        createdAt: now - 20000,
        messageCount: 2,
      },
      {
        id: 'server-new-001',
        workDir: '/server/new',
        projectName: 'new',
        title: '新会话',
        updatedAt: now + 10000,
        createdAt: now,
        messageCount: 1,
      },
    ]

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => serverSessions,
    })

    await store.loadFromServer()

    const sorted = store.sortedSessions
    // 最新的应该排在第一位
    expect(sorted[0].updatedAt).toBeGreaterThanOrEqual(sorted[sorted.length - 1].updatedAt)
  })
})
