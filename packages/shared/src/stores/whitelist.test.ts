import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useWhitelistStore } from './whitelist'

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value }),
    removeItem: vi.fn((key: string) => { delete store[key] }),
    clear: vi.fn(() => { store = {} }),
  }
})()

Object.defineProperty(window, 'localStorage', { value: localStorageMock })

describe('useWhitelistStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorageMock.clear()
    vi.clearAllMocks()
  })

  it('初始状态：entries 为空数组', () => {
    const store = useWhitelistStore()
    expect(store.entries).toHaveLength(0)
  })

  it('addEntry：添加白名单条目', () => {
    const store = useWhitelistStore()
    store.addEntry('npm run', '运行 npm 脚本')

    expect(store.entries).toHaveLength(1)
    expect(store.entries[0].pattern).toBe('npm run')
    expect(store.entries[0].description).toBe('运行 npm 脚本')
    expect(store.entries[0].id).toBeTruthy()
    expect(store.entries[0].addedAt).toBeGreaterThan(0)
  })

  it('addEntry：不允许重复 pattern', () => {
    const store = useWhitelistStore()
    store.addEntry('npm run')
    store.addEntry('npm run')

    expect(store.entries).toHaveLength(1)
  })

  it('addEntry：无描述时 description 为 undefined', () => {
    const store = useWhitelistStore()
    store.addEntry('git status')

    expect(store.entries[0].description).toBeUndefined()
  })

  it('removeEntry：删除指定条目', () => {
    const store = useWhitelistStore()
    store.addEntry('npm run')
    store.addEntry('git status')

    const idToRemove = store.entries[0].id
    store.removeEntry(idToRemove)

    expect(store.entries).toHaveLength(1)
    expect(store.entries[0].pattern).toBe('git status')
  })

  it('removeEntry：删除不存在的 id 无副作用', () => {
    const store = useWhitelistStore()
    store.addEntry('npm run')
    store.removeEntry('non-existent-id')

    expect(store.entries).toHaveLength(1)
  })

  it('isWhitelisted：命中完全匹配', () => {
    const store = useWhitelistStore()
    store.addEntry('git status')

    expect(store.isWhitelisted('git status')).toBe(true)
  })

  it('isWhitelisted：命中包含匹配', () => {
    const store = useWhitelistStore()
    store.addEntry('npm run')

    expect(store.isWhitelisted('npm run build')).toBe(true)
    expect(store.isWhitelisted('npm run test:unit')).toBe(true)
  })

  it('isWhitelisted：未命中', () => {
    const store = useWhitelistStore()
    store.addEntry('npm run')

    expect(store.isWhitelisted('yarn install')).toBe(false)
    expect(store.isWhitelisted('pip install')).toBe(false)
  })

  it('isWhitelisted：空白名单始终返回 false', () => {
    const store = useWhitelistStore()

    expect(store.isWhitelisted('any command')).toBe(false)
  })

  it('saveToStorage：保存到 localStorage', () => {
    const store = useWhitelistStore()
    store.addEntry('npm run', '测试')

    expect(localStorageMock.setItem).toHaveBeenCalled()
    const savedArgs = localStorageMock.setItem.mock.calls[localStorageMock.setItem.mock.calls.length - 1]
    expect(savedArgs?.[0]).toBe('claude-code-ui:whitelist')
    const saved = JSON.parse(savedArgs?.[1] ?? '[]')
    expect(saved).toHaveLength(1)
    expect(saved[0].pattern).toBe('npm run')
  })

  it('loadFromStorage：从 localStorage 加载数据', () => {
    const mockEntries = [
      { id: 'id1', pattern: 'npm run', description: '测试', addedAt: Date.now() },
      { id: 'id2', pattern: 'git status', addedAt: Date.now() },
    ]
    localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(mockEntries))

    const store = useWhitelistStore()
    store.loadFromStorage()

    expect(store.entries).toHaveLength(2)
    expect(store.entries[0].pattern).toBe('npm run')
    expect(store.entries[1].pattern).toBe('git status')
  })

  it('loadFromStorage：localStorage 无数据时 entries 保持为空', () => {
    localStorageMock.getItem.mockReturnValueOnce(null as unknown as string)

    const store = useWhitelistStore()
    store.loadFromStorage()

    expect(store.entries).toHaveLength(0)
  })

  it('loadFromStorage：localStorage 数据损坏时不崩溃', () => {
    localStorageMock.getItem.mockReturnValueOnce('invalid json{{')

    const store = useWhitelistStore()
    expect(() => store.loadFromStorage()).not.toThrow()
    expect(store.entries).toHaveLength(0)
  })

  it('clearAll：清除所有条目', () => {
    const store = useWhitelistStore()
    store.addEntry('npm run')
    store.addEntry('git status')
    store.clearAll()

    expect(store.entries).toHaveLength(0)
  })
})
