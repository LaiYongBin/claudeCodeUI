import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface McpServer {
  id: string
  name: string
  command: string
  args: string[]
  env: Record<string, string>
  enabled: boolean
  status: 'online' | 'offline' | 'connecting' | 'error'
  description: string
}

export const useMcpStore = defineStore('mcp', () => {
  const servers = ref<McpServer[]>([])
  const enabledServers = computed(() => servers.value.filter(s => s.enabled))

  function addServer(server: Omit<McpServer, 'id' | 'status'>): void {
    servers.value.push({
      ...server,
      id: generateId(),
      status: 'offline',
    })
    saveToStorage()
  }

  function updateServer(id: string, updates: Partial<Omit<McpServer, 'id'>>): void {
    const idx = servers.value.findIndex(s => s.id === id)
    if (idx !== -1) {
      servers.value[idx] = { ...servers.value[idx], ...updates }
      saveToStorage()
    }
  }

  function removeServer(id: string): void {
    servers.value = servers.value.filter(s => s.id !== id)
    saveToStorage()
  }

  function toggleServer(id: string): void {
    const server = servers.value.find(s => s.id === id)
    if (server) {
      server.enabled = !server.enabled
      saveToStorage()
    }
  }

  // 模拟状态检测（实际需调用 platform API）
  async function checkStatus(id: string): Promise<void> {
    const server = servers.value.find(s => s.id === id)
    if (!server || !server.enabled) return
    server.status = 'connecting'
    // TODO: 通过 platform.shell 检测实际状态
    await new Promise(r => setTimeout(r, 500))
    server.status = 'online' // mock
  }

  function generateId(): string {
    return `mcp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  }

  function loadFromStorage(): void {
    try {
      const raw = localStorage.getItem('claude-code-ui:mcp-servers')
      if (raw) servers.value = JSON.parse(raw)
    } catch {}
  }

  function saveToStorage(): void {
    localStorage.setItem('claude-code-ui:mcp-servers', JSON.stringify(servers.value))
  }

  loadFromStorage()

  return { servers, enabledServers, addServer, updateServer, removeServer, toggleServer, checkStatus }
})
