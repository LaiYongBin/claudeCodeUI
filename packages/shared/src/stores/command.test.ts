import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useCommandStore, BUILTIN_COMMANDS } from './command'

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

describe('CommandStore', () => {
  beforeEach(() => {
    localStorageMock.clear()
    setActivePinia(createPinia())
  })

  // BUILTIN_COMMANDS 完整性
  it('BUILTIN_COMMANDS 包含所有预期命令', () => {
    const expectedCommands = ['/help', '/clear', '/compact', '/status', '/permissions', '/model', '/login', '/logout']
    const names = BUILTIN_COMMANDS.map(c => c.name)
    for (const cmd of expectedCommands) {
      expect(names).toContain(cmd)
    }
    expect(names).toHaveLength(expectedCommands.length)
  })

  it('BUILTIN_COMMANDS 每条命令都有描述', () => {
    for (const cmd of BUILTIN_COMMANDS) {
      expect(cmd.description).toBeTruthy()
    }
  })

  // 自定义命令
  it('初始状态下自定义命令列表为空', () => {
    const store = useCommandStore()
    expect(store.customCommands).toEqual([])
  })

  it('addCustomCommand 能正确添加命令', () => {
    const store = useCommandStore()
    store.addCustomCommand({ name: 'my-cmd', content: 'echo hello', description: '测试命令' })
    expect(store.customCommands).toHaveLength(1)
    expect(store.customCommands[0].name).toBe('my-cmd')
    expect(store.customCommands[0].id).toMatch(/^cmd-/)
  })

  it('removeCustomCommand 能正确删除命令', () => {
    const store = useCommandStore()
    store.addCustomCommand({ name: 'to-delete', content: 'rm -rf', description: '' })
    const id = store.customCommands[0].id
    store.removeCustomCommand(id)
    expect(store.customCommands).toHaveLength(0)
  })

  it('updateCustomCommand 能正确更新命令', () => {
    const store = useCommandStore()
    store.addCustomCommand({ name: 'old', content: 'old content', description: '' })
    const id = store.customCommands[0].id
    store.updateCustomCommand(id, { name: 'new', content: 'new content' })
    expect(store.customCommands[0].name).toBe('new')
    expect(store.customCommands[0].content).toBe('new content')
  })

  it('updateCustomCommand 对不存在的 id 无操作', () => {
    const store = useCommandStore()
    store.addCustomCommand({ name: 'cmd', content: 'content', description: '' })
    const before = store.customCommands[0].name
    store.updateCustomCommand('nonexistent', { name: 'changed' })
    expect(store.customCommands[0].name).toBe(before)
  })

  // 策略
  it('初始状态下策略列表为空', () => {
    const store = useCommandStore()
    expect(store.strategies).toEqual([])
  })

  it('addStrategy 能正确添加策略', () => {
    const store = useCommandStore()
    store.addStrategy({ name: 'my-strategy', description: '测试策略', template: '请帮我...' })
    expect(store.strategies).toHaveLength(1)
    expect(store.strategies[0].name).toBe('my-strategy')
    expect(store.strategies[0].id).toMatch(/^stg-/)
  })

  it('removeStrategy 能正确删除策略', () => {
    const store = useCommandStore()
    store.addStrategy({ name: 'stg', description: '', template: 'tpl' })
    const id = store.strategies[0].id
    store.removeStrategy(id)
    expect(store.strategies).toHaveLength(0)
  })

  it('updateStrategy 能正确更新策略', () => {
    const store = useCommandStore()
    store.addStrategy({ name: 'old-stg', description: '', template: 'old tpl' })
    const id = store.strategies[0].id
    store.updateStrategy(id, { name: 'new-stg', template: 'new tpl' })
    expect(store.strategies[0].name).toBe('new-stg')
    expect(store.strategies[0].template).toBe('new tpl')
  })

  // 持久化
  it('持久化：addCustomCommand 后数据写入 localStorage', () => {
    const store = useCommandStore()
    store.addCustomCommand({ name: 'persist-cmd', content: 'echo', description: '' })
    const raw = localStorageMock.getItem('claude-code-ui:custom-commands')
    expect(raw).not.toBeNull()
    const parsed = JSON.parse(raw!)
    expect(parsed[0].name).toBe('persist-cmd')
  })

  it('持久化：addStrategy 后数据写入 localStorage', () => {
    const store = useCommandStore()
    store.addStrategy({ name: 'persist-stg', description: '', template: 'tpl' })
    const raw = localStorageMock.getItem('claude-code-ui:strategies')
    expect(raw).not.toBeNull()
    const parsed = JSON.parse(raw!)
    expect(parsed[0].name).toBe('persist-stg')
  })

  it('持久化：新建 store 从 localStorage 加载', () => {
    const store1 = useCommandStore()
    store1.addCustomCommand({ name: 'loaded-cmd', content: 'ls', description: '' })
    store1.addStrategy({ name: 'loaded-stg', description: '', template: 'do something' })

    setActivePinia(createPinia())
    const store2 = useCommandStore()
    expect(store2.customCommands[0].name).toBe('loaded-cmd')
    expect(store2.strategies[0].name).toBe('loaded-stg')
  })
})
