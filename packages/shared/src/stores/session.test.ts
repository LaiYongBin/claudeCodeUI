import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useSessionStore } from './session'

// 模拟 localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value },
    removeItem: (key: string) => { delete store[key] },
    clear: () => { store = {} },
  }
})()

Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock })

describe('useSessionStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorageMock.clear()
    vi.restoreAllMocks()
  })

  describe('createSession', () => {
    it('创建会话并设置正确字段', () => {
      const store = useSessionStore()
      const session = store.createSession('/home/user/projects/my-app')

      expect(session.id).toBeTruthy()
      expect(session.title).toBe('新会话')
      expect(session.workDir).toBe('/home/user/projects/my-app')
      expect(session.projectName).toBe('my-app')
      expect(session.messages).toEqual([])
      expect(session.createdAt).toBeGreaterThan(0)
      expect(session.updatedAt).toBeGreaterThan(0)
    })

    it('生成唯一的会话 ID', () => {
      const store = useSessionStore()
      const s1 = store.createSession('/path/a')
      const s2 = store.createSession('/path/b')

      expect(s1.id).not.toBe(s2.id)
    })

    it('createSession 生成有效 UUID 格式的 ID', () => {
      const store = useSessionStore()
      const session = store.createSession('/test')
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      expect(uuidRegex.test(session.id)).toBe(true)
    })

    it('新建会话成为活跃会话', () => {
      const store = useSessionStore()
      const session = store.createSession('/path/test')

      expect(store.activeSessionId).toBe(session.id)
    })

    it('新建会话被添加到列表首位', () => {
      const store = useSessionStore()
      store.createSession('/path/first')
      const second = store.createSession('/path/second')

      expect(store.sessions[0].id).toBe(second.id)
    })
  })

  describe('deleteSession', () => {
    it('删除指定会话', () => {
      const store = useSessionStore()
      const session = store.createSession('/path/test')
      expect(store.sessions).toHaveLength(1)

      store.deleteSession(session.id)
      expect(store.sessions).toHaveLength(0)
    })

    it('删除活跃会话后更新 activeSessionId', () => {
      const store = useSessionStore()
      const s1 = store.createSession('/path/1')
      const s2 = store.createSession('/path/2')
      store.activeSessionId = s2.id

      store.deleteSession(s2.id)

      expect(store.activeSessionId).toBe(s1.id)
    })

    it('删除不存在的会话不报错', () => {
      const store = useSessionStore()
      expect(() => store.deleteSession('non-existent-id')).not.toThrow()
    })
  })

  describe('clearMessages', () => {
    it('清空指定会话的消息', () => {
      const store = useSessionStore()
      const session = store.createSession('/path/test')
      store.addMessage(session.id, {
        role: 'user',
        content: [{ type: 'text', text: 'hello' }],
        timestamp: Date.now(),
        status: 'success',
      })
      expect(session.messages).toHaveLength(1)

      store.clearMessages(session.id)
      expect(session.messages).toHaveLength(0)
    })
  })

  describe('searchSessions', () => {
    it('按标题过滤会话', () => {
      const store = useSessionStore()
      const s1 = store.createSession('/path/1')
      const s2 = store.createSession('/path/2')
      store.updateSessionTitle(s1.id, '前端开发任务')
      store.updateSessionTitle(s2.id, '后端 API 设计')

      const result = store.searchSessions('前端')
      expect(result).toHaveLength(1)
      expect(result[0].id).toBe(s1.id)
    })

    it('空查询返回所有会话', () => {
      const store = useSessionStore()
      store.createSession('/path/1')
      store.createSession('/path/2')

      const result = store.searchSessions('')
      expect(result).toHaveLength(2)
    })

    it('无匹配时返回空数组', () => {
      const store = useSessionStore()
      store.createSession('/path/test')

      const result = store.searchSessions('xyz-not-exist')
      expect(result).toHaveLength(0)
    })
  })

  describe('sortedSessions', () => {
    it('按 updatedAt 倒序排列', async () => {
      const store = useSessionStore()
      const s1 = store.createSession('/path/1')

      // 确保时间戳不同
      await new Promise((r) => setTimeout(r, 2))
      store.createSession('/path/2')
      await new Promise((r) => setTimeout(r, 2))
      const s3 = store.createSession('/path/3')

      // 更新 s1 使其最新
      await new Promise((r) => setTimeout(r, 2))
      store.updateSessionTitle(s1.id, '更新标题')

      const sorted = store.sortedSessions
      expect(sorted[0].id).toBe(s1.id)
      expect(sorted[sorted.length - 1].id).not.toBe(s1.id)
      // s3 应该是第二新的
      expect(sorted[1].id).toBe(s3.id)
    })
  })

  describe('addMessage / updateMessage', () => {
    it('添加消息并返回带 id 的消息对象', () => {
      const store = useSessionStore()
      const session = store.createSession('/path/test')
      const msg = store.addMessage(session.id, {
        role: 'user',
        content: [{ type: 'text', text: '你好' }],
        timestamp: Date.now(),
        status: 'success',
      })

      expect(msg.id).toBeTruthy()
      expect(session.messages).toHaveLength(1)
    })

    it('更新消息内容', () => {
      const store = useSessionStore()
      const session = store.createSession('/path/test')
      const msg = store.addMessage(session.id, {
        role: 'assistant',
        content: [{ type: 'text', text: '...' }],
        timestamp: Date.now(),
        status: 'streaming',
      })

      store.updateMessage(session.id, msg.id, { status: 'success' })

      const updated = session.messages.find((m) => m.id === msg.id)
      expect(updated?.status).toBe('success')
    })
  })

  describe('持久化（localStorage）', () => {
    it('createSession 后保存到 localStorage', () => {
      const store = useSessionStore()
      store.createSession('/path/test')

      const raw = localStorageMock.getItem('claude-code-ui:sessions')
      expect(raw).toBeTruthy()
      const parsed = JSON.parse(raw!)
      expect(parsed.sessions).toHaveLength(1)
    })

    it('loadFromStorage 恢复会话数据', () => {
      localStorageMock.setItem(
        'claude-code-ui:sessions',
        JSON.stringify({
          sessions: [
            {
              id: 'test-id',
              title: '测试会话',
              workDir: '/path',
              projectName: 'path',
              messages: [],
              createdAt: 1000,
              updatedAt: 1000,
            },
          ],
          activeSessionId: 'test-id',
        }),
      )

      setActivePinia(createPinia())
      const newStore = useSessionStore()
      newStore.loadFromStorage()

      expect(newStore.sessions).toHaveLength(1)
      expect(newStore.sessions[0].id).toBe('test-id')
      expect(newStore.activeSessionId).toBe('test-id')
    })

    it('当 localStorage 数据损坏时不抛出错误', () => {
      localStorageMock.setItem('claude-code-ui:sessions', 'invalid-json')

      const store = useSessionStore()
      expect(() => store.loadFromStorage()).not.toThrow()
    })
  })
})
