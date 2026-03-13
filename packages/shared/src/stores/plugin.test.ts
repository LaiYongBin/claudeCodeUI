import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { usePluginStore } from './plugin'
import type { Plugin } from '../types'

// Mock fetch
const mockPlugins: Plugin[] = [
  { id: 'git', name: 'Git Integration', version: '1.0.0', description: 'Enhanced git', enabled: true, configurable: false, config: {} },
  { id: 'search', name: 'Web Search', version: '1.2.0', description: 'Search the web', enabled: false, configurable: true, config: { maxResults: 5 } },
]

describe('PluginStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.restoreAllMocks()
  })

  it('初始状态下插件列表为空', () => {
    const store = usePluginStore()
    expect(store.plugins).toEqual([])
  })

  it('loadPlugins 从 API 加载插件', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockPlugins,
    }))
    const store = usePluginStore()
    await store.loadPlugins()
    expect(store.plugins.length).toBe(2)
    expect(store.plugins.find(p => p.id === 'git')).toBeDefined()
    expect(store.plugins.find(p => p.id === 'search')).toBeDefined()
  })

  it('loadPlugins 在 API 失败时保持空列表', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')))
    const store = usePluginStore()
    await store.loadPlugins()
    expect(store.plugins).toEqual([])
  })

  it('togglePlugin 能正确切换启用状态', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => mockPlugins }))
    const store = usePluginStore()
    await store.loadPlugins()
    const git = store.plugins.find(p => p.id === 'git')!
    const initialEnabled = git.enabled
    store.togglePlugin('git')
    expect(store.plugins.find(p => p.id === 'git')!.enabled).toBe(!initialEnabled)
    store.togglePlugin('git')
    expect(store.plugins.find(p => p.id === 'git')!.enabled).toBe(initialEnabled)
  })

  it('updateConfig 能正确更新配置', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => mockPlugins }))
    const store = usePluginStore()
    await store.loadPlugins()
    store.updateConfig('search', { maxResults: 10, safeSearch: true })
    const search = store.plugins.find(p => p.id === 'search')!
    expect(search.config?.maxResults).toBe(10)
    expect(search.config?.safeSearch).toBe(true)
  })

  it('updateConfig 对不存在的插件无操作', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => mockPlugins }))
    const store = usePluginStore()
    await store.loadPlugins()
    const before = store.plugins.length
    store.updateConfig('nonexistent', { key: 'value' })
    expect(store.plugins.length).toBe(before)
  })

  it('uninstallPlugin 能正确卸载插件', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => mockPlugins }))
    const store = usePluginStore()
    await store.loadPlugins()
    store.uninstallPlugin('git')
    expect(store.plugins.find(p => p.id === 'git')).toBeUndefined()
  })
})
