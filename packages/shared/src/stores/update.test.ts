import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

describe('useUpdateStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('compareVersions - 较高版本应返回 1', async () => {
    const { useUpdateStore } = await import('./update')
    const store = useUpdateStore()

    expect(store.compareVersions('1.2.0', '1.1.0')).toBe(1)
    expect(store.compareVersions('2.0.0', '1.9.9')).toBe(1)
    expect(store.compareVersions('1.1.1', '1.1.0')).toBe(1)
  })

  it('compareVersions - 较低版本应返回 -1', async () => {
    const { useUpdateStore } = await import('./update')
    const store = useUpdateStore()

    expect(store.compareVersions('1.0.0', '1.1.0')).toBe(-1)
    expect(store.compareVersions('0.9.9', '1.0.0')).toBe(-1)
  })

  it('compareVersions - 相同版本应返回 0', async () => {
    const { useUpdateStore } = await import('./update')
    const store = useUpdateStore()

    expect(store.compareVersions('1.0.0', '1.0.0')).toBe(0)
    expect(store.compareVersions('0.1.0', '0.1.0')).toBe(0)
  })

  it('hasUpdate - latestVersion 高于 currentVersion 时应为 true', async () => {
    const { useUpdateStore } = await import('./update')
    const store = useUpdateStore()

    store.latestVersion = '1.0.0'
    // currentVersion 默认为 0.1.0
    expect(store.hasUpdate).toBe(true)
  })

  it('hasUpdate - latestVersion 等于 currentVersion 时应为 false', async () => {
    const { useUpdateStore } = await import('./update')
    const store = useUpdateStore()

    store.latestVersion = '0.1.0'
    expect(store.hasUpdate).toBe(false)
  })

  it('hasUpdate - latestVersion 为 null 时应为 false', async () => {
    const { useUpdateStore } = await import('./update')
    const store = useUpdateStore()

    store.latestVersion = null
    expect(store.hasUpdate).toBe(false)
  })

  it('checkForUpdates - 成功时应更新 latestVersion 和 releaseNotes', async () => {
    const mockResponse = {
      tag_name: 'v2.0.0',
      body: '## What\'s New\n- Feature A\n- Bug fix B',
      html_url: 'https://github.com/example/releases/tag/v2.0.0',
    }

    vi.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    } as Response)

    const { useUpdateStore } = await import('./update')
    const store = useUpdateStore()

    await store.checkForUpdates()

    expect(store.latestVersion).toBe('2.0.0')
    expect(store.releaseNotes).toBe(mockResponse.body)
    expect(store.downloadUrl).toBe(mockResponse.html_url)
    expect(store.isChecking).toBe(false)
  })

  it('checkForUpdates - 请求失败时应静默失败，不抛出错误', async () => {
    vi.spyOn(global, 'fetch').mockRejectedValueOnce(new Error('Network error'))

    const { useUpdateStore } = await import('./update')
    const store = useUpdateStore()

    await expect(store.checkForUpdates()).resolves.not.toThrow()
    expect(store.isChecking).toBe(false)
    expect(store.latestVersion).toBeNull()
  })

  it('checkForUpdates - 响应非 ok 时应静默跳过', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: false,
    } as Response)

    const { useUpdateStore } = await import('./update')
    const store = useUpdateStore()

    await store.checkForUpdates()

    expect(store.latestVersion).toBeNull()
    expect(store.isChecking).toBe(false)
  })

  it('setAutoCheck - 应更新 autoCheckEnabled 并持久化到 localStorage', async () => {
    const { useUpdateStore } = await import('./update')
    const store = useUpdateStore()

    store.setAutoCheck(false)

    expect(store.autoCheckEnabled).toBe(false)
    expect(localStorage.getItem('claude-code-ui:auto-check-updates')).toBe('false')

    store.setAutoCheck(true)

    expect(store.autoCheckEnabled).toBe(true)
    expect(localStorage.getItem('claude-code-ui:auto-check-updates')).toBe('true')
  })

  it('loadFromStorage - 应从 localStorage 恢复 autoCheckEnabled', async () => {
    localStorage.setItem('claude-code-ui:auto-check-updates', 'false')

    const { useUpdateStore } = await import('./update')
    const store = useUpdateStore()
    store.loadFromStorage()

    expect(store.autoCheckEnabled).toBe(false)
  })
})
