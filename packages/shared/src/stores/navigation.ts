import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface RecentProject {
  path: string
  name: string
  lastVisited: number
}

export interface RecentSession {
  id: string
  title: string
  workDir: string
  projectName: string
  lastVisited: number
}

export interface SearchResults {
  sessions: RecentSession[]
  projects: RecentProject[]
  commands: string[]
}

const STORAGE_KEY_PROJECTS = 'claude-code-ui:recent-projects'
const STORAGE_KEY_SESSIONS = 'claude-code-ui:recent-sessions'
const MAX_RECENT = 10

export const useNavigationStore = defineStore('navigation', () => {
  const recentProjects = ref<RecentProject[]>([])
  const recentSessions = ref<RecentSession[]>([])
  const history = ref<string[]>([])
  const historyIndex = ref(-1)

  function addRecentProject(path: string): void {
    recentProjects.value = [
      { path, name: path.split('/').filter(Boolean).pop() ?? path, lastVisited: Date.now() },
      ...recentProjects.value.filter(p => p.path !== path),
    ].slice(0, MAX_RECENT)
    saveToStorage()
  }

  function addRecentSession(session: { id: string; title: string; workDir: string; projectName: string }): void {
    recentSessions.value = [
      { ...session, lastVisited: Date.now() },
      ...recentSessions.value.filter(s => s.id !== session.id),
    ].slice(0, MAX_RECENT)
    saveToStorage()
  }

  function searchAll(query: string): SearchResults {
    if (!query.trim()) return { sessions: [], projects: [], commands: [] }
    const q = query.toLowerCase()
    return {
      sessions: recentSessions.value.filter(
        s => s.title.toLowerCase().includes(q) || s.projectName.toLowerCase().includes(q)
      ),
      projects: recentProjects.value.filter(
        p => p.name.toLowerCase().includes(q) || p.path.toLowerCase().includes(q)
      ),
      commands: [],
    }
  }

  function loadFromStorage(): void {
    try {
      const rawProjects = localStorage.getItem(STORAGE_KEY_PROJECTS)
      if (rawProjects) {
        const parsed = JSON.parse(rawProjects)
        if (Array.isArray(parsed)) recentProjects.value = parsed
      }
      const rawSessions = localStorage.getItem(STORAGE_KEY_SESSIONS)
      if (rawSessions) {
        const parsed = JSON.parse(rawSessions)
        if (Array.isArray(parsed)) recentSessions.value = parsed
      }
    } catch {
      // 解析失败，忽略
    }
  }

  function saveToStorage(): void {
    try {
      localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(recentProjects.value))
      localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(recentSessions.value))
    } catch {
      // 存储失败，忽略
    }
  }

  // 初始化时加载
  loadFromStorage()

  return {
    recentProjects,
    recentSessions,
    history,
    historyIndex,
    addRecentProject,
    addRecentSession,
    searchAll,
    loadFromStorage,
    saveToStorage,
  }
})
