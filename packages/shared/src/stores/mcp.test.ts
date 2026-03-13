import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useMcpStore } from './mcp'

// Mock localStorage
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

describe('McpStore', () => {
  beforeEach(() => {
    localStorageMock.clear()
    setActivePinia(createPinia())
  })

  it('初始状态下服务器列表为空', () => {
    const store = useMcpStore()
    expect(store.servers).toEqual([])
  })

  it('addServer 能正确添加服务器', () => {
    const store = useMcpStore()
    store.addServer({
      name: 'test-server',
      command: 'npx',
      args: ['-y', 'test'],
      env: {},
      enabled: true,
      description: '测试服务器',
    })
    expect(store.servers).toHaveLength(1)
    expect(store.servers[0].name).toBe('test-server')
    expect(store.servers[0].status).toBe('offline')
    expect(store.servers[0].id).toMatch(/^mcp-/)
  })

  it('updateServer 能正确更新服务器', () => {
    const store = useMcpStore()
    store.addServer({
      name: 'old-name',
      command: 'node',
      args: [],
      env: {},
      enabled: true,
      description: '',
    })
    const id = store.servers[0].id
    store.updateServer(id, { name: 'new-name' })
    expect(store.servers[0].name).toBe('new-name')
  })

  it('removeServer 能正确删除服务器', () => {
    const store = useMcpStore()
    store.addServer({
      name: 'to-delete',
      command: 'node',
      args: [],
      env: {},
      enabled: true,
      description: '',
    })
    const id = store.servers[0].id
    store.removeServer(id)
    expect(store.servers).toHaveLength(0)
  })

  it('toggleServer 能正确切换启用状态', () => {
    const store = useMcpStore()
    store.addServer({
      name: 'toggle-test',
      command: 'node',
      args: [],
      env: {},
      enabled: true,
      description: '',
    })
    const id = store.servers[0].id
    expect(store.servers[0].enabled).toBe(true)
    store.toggleServer(id)
    expect(store.servers[0].enabled).toBe(false)
    store.toggleServer(id)
    expect(store.servers[0].enabled).toBe(true)
  })

  it('checkStatus 模拟更新状态', async () => {
    const store = useMcpStore()
    store.addServer({
      name: 'status-test',
      command: 'node',
      args: [],
      env: {},
      enabled: true,
      description: '',
    })
    const id = store.servers[0].id
    await store.checkStatus(id)
    expect(store.servers[0].status).toBe('online')
  })

  it('checkStatus 对禁用服务器不执行', async () => {
    const store = useMcpStore()
    store.addServer({
      name: 'disabled',
      command: 'node',
      args: [],
      env: {},
      enabled: false,
      description: '',
    })
    const id = store.servers[0].id
    await store.checkStatus(id)
    expect(store.servers[0].status).toBe('offline')
  })

  it('enabledServers 只返回启用的服务器', () => {
    const store = useMcpStore()
    store.addServer({ name: 'a', command: 'a', args: [], env: {}, enabled: true, description: '' })
    store.addServer({ name: 'b', command: 'b', args: [], env: {}, enabled: false, description: '' })
    expect(store.enabledServers).toHaveLength(1)
    expect(store.enabledServers[0].name).toBe('a')
  })

  it('持久化：addServer 后数据写入 localStorage', () => {
    const store = useMcpStore()
    store.addServer({ name: 'persist', command: 'node', args: [], env: {}, enabled: true, description: '' })
    const raw = localStorageMock.getItem('claude-code-ui:mcp-servers')
    expect(raw).not.toBeNull()
    const parsed = JSON.parse(raw!)
    expect(parsed[0].name).toBe('persist')
  })

  it('持久化：新建 store 时从 localStorage 加载', () => {
    const store1 = useMcpStore()
    store1.addServer({ name: 'from-storage', command: 'node', args: [], env: {}, enabled: true, description: '' })

    // 重新创建 pinia 模拟重载
    setActivePinia(createPinia())
    const store2 = useMcpStore()
    expect(store2.servers[0].name).toBe('from-storage')
  })
})
