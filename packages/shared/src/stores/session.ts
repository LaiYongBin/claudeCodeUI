import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Session, Message } from '../types'
import { generateId, getProjectName } from '../utils'

const STORAGE_KEY = 'claude-code-ui:sessions'
const MAX_SESSIONS = 100

export const useSessionStore = defineStore('session', () => {
  const sessions = ref<Session[]>([])
  const activeSessionId = ref<string | null>(null)

  const activeSession = computed(
    () => sessions.value.find((s) => s.id === activeSessionId.value) ?? null,
  )

  // 取 updatedAt / createdAt / lastActiveAt 三者中最大值排序（有哪个用哪个，取最大）
  const sortedSessions = computed(() =>
    [...sessions.value].sort((a, b) => {
      const ta = Math.max(a.updatedAt ?? 0, a.createdAt ?? 0, a.lastActiveAt ?? 0)
      const tb = Math.max(b.updatedAt ?? 0, b.createdAt ?? 0, b.lastActiveAt ?? 0)
      return tb - ta
    }),
  )

  function createSession(workDir: string): Session {
    const session: Session = {
      id: crypto.randomUUID(),
      title: '新会话',
      workDir,
      projectName: getProjectName(workDir),
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    sessions.value.unshift(session)
    activeSessionId.value = session.id
    // 超出最大数量时删除最旧的
    if (sessions.value.length > MAX_SESSIONS) {
      const sorted = [...sessions.value].sort((a, b) => a.updatedAt - b.updatedAt)
      const toRemove = sorted.slice(0, sessions.value.length - MAX_SESSIONS)
      for (const s of toRemove) {
        const idx = sessions.value.findIndex((x) => x.id === s.id)
        if (idx !== -1) sessions.value.splice(idx, 1)
      }
    }
    saveToStorage()
    return session
  }

  function deleteSession(id: string): void {
    const idx = sessions.value.findIndex((s) => s.id === id)
    if (idx === -1) return
    sessions.value.splice(idx, 1)
    if (activeSessionId.value === id) {
      activeSessionId.value = sessions.value[0]?.id ?? null
    }
    saveToStorage()
  }

  function clearMessages(id: string): void {
    const session = sessions.value.find((s) => s.id === id)
    if (!session) return
    session.messages = []
    session.updatedAt = Date.now()
    saveToStorage()
  }

  function switchSession(id: string): void {
    const session = sessions.value.find((s) => s.id === id)
    if (!session) return
    activeSessionId.value = id
    session.lastActiveAt = Date.now()
    saveToStorage()
  }

  function addMessage(sessionId: string, message: Omit<Message, 'id'>): Message {
    const session = sessions.value.find((s) => s.id === sessionId)
    if (!session) throw new Error(`Session ${sessionId} not found`)
    const newMessage: Message = {
      ...message,
      id: generateId(),
    }
    session.messages.push(newMessage)
    session.updatedAt = Date.now()
    saveToStorage()
    return newMessage
  }

  function updateMessage(
    sessionId: string,
    messageId: string,
    updates: Partial<Message>,
  ): void {
    const session = sessions.value.find((s) => s.id === sessionId)
    if (!session) return
    const msgIdx = session.messages.findIndex((m) => m.id === messageId)
    if (msgIdx === -1) return
    session.messages[msgIdx] = { ...session.messages[msgIdx], ...updates }
    session.updatedAt = Date.now()
    saveToStorage()
  }

  function updateSessionTitle(id: string, title: string): void {
    const session = sessions.value.find((s) => s.id === id)
    if (!session) return
    session.title = title
    session.updatedAt = Date.now()
    saveToStorage()
  }

  // 搜索（按 title 过滤）
  function searchSessions(query: string): Session[] {
    if (!query.trim()) return sortedSessions.value
    const lower = query.toLowerCase()
    return sortedSessions.value.filter(
      (s) =>
        s.title.toLowerCase().includes(lower) ||
        s.projectName.toLowerCase().includes(lower),
    )
  }

  // 从服务端加载会话历史（合并到本地列表）
  async function loadFromServer(): Promise<void> {
    if (typeof window === 'undefined') return

    const response = await fetch('/api/sessions')
    if (!response.ok) {
      throw new Error(`Failed to load sessions from server: ${response.status}`)
    }

    const serverSessions = (await response.json()) as Array<{
      id: string
      workDir: string
      projectName: string
      title: string
      updatedAt: number
      createdAt: number
      messageCount: number
    }>

    const existingIds = new Set(sessions.value.map((s) => s.id))

    for (const s of serverSessions) {
      if (!existingIds.has(s.id)) {
        sessions.value.push({
          id: s.id,
          title: s.title,
          workDir: s.workDir,
          projectName: s.projectName,
          messages: [],
          createdAt: s.createdAt,
          updatedAt: s.updatedAt,
        })
        existingIds.add(s.id)
      }
    }

    // 按三个时间最大值倒序重新排列
    sessions.value.sort((a, b) => {
      const ta = Math.max(a.updatedAt ?? 0, a.createdAt ?? 0, a.lastActiveAt ?? 0)
      const tb = Math.max(b.updatedAt ?? 0, b.createdAt ?? 0, b.lastActiveAt ?? 0)
      return tb - ta
    })
  }

  // 按需加载某会话的历史消息（force=true 时强制重新拉取）
  async function loadSessionMessages(sessionId: string, force = false): Promise<void> {
    if (typeof window === 'undefined') return

    const session = sessions.value.find((s) => s.id === sessionId)
    if (!session) return
    // 非强制时若已有消息则跳过
    if (!force && session.messages.length > 0) return

    try {
      const response = await fetch(`/api/sessions/${sessionId}/messages`)
      if (!response.ok) return

      const messages = (await response.json()) as Array<{
        id: string
        role: 'user' | 'assistant'
        content: Array<{ type: string; [key: string]: unknown }>
        timestamp: number
        status: 'success'
      }>

      if (messages.length > 0) {
        session.messages = messages as unknown as Message[]
      }
    } catch {
      // 忽略加载失败
    }
  }

  // 持久化（localStorage）
  function loadFromStorage(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const stored = JSON.parse(raw)
      if (Array.isArray(stored.sessions)) {
        sessions.value = stored.sessions
      }
      if (stored.activeSessionId) {
        activeSessionId.value = stored.activeSessionId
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
          sessions: sessions.value,
          activeSessionId: activeSessionId.value,
        }),
      )
    } catch {
      // 存储失败，忽略
    }
  }

  return {
    sessions,
    activeSessionId,
    activeSession,
    sortedSessions,
    createSession,
    deleteSession,
    clearMessages,
    switchSession,
    addMessage,
    updateMessage,
    updateSessionTitle,
    searchSessions,
    loadFromStorage,
    loadFromServer,
    loadSessionMessages,
    saveToStorage,
  }
})
