import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { setPlatform } from '../platform'
import type { Platform } from '../platform'

// mock platform
function createMockPlatform(overrides?: Partial<Platform['fs']>): Platform {
  return {
    isDesktop: true,
    fs: {
      readFile: vi.fn().mockResolvedValue('# Test Content'),
      writeFile: vi.fn().mockResolvedValue(undefined),
      listDir: vi.fn().mockResolvedValue([]),
      exists: vi.fn().mockResolvedValue(true),
      deleteFile: vi.fn().mockResolvedValue(undefined),
      getHomeDir: vi.fn().mockResolvedValue('/home/user'),
      ...overrides,
    },
    shell: {
      sendMessage: vi.fn(),
      stopSession: vi.fn(),
    },
    dialog: {
      showOpenFile: vi.fn().mockResolvedValue(null),
      showSaveFile: vi.fn().mockResolvedValue(null),
    },
  }
}

describe('useFileTreeStore', () => {
  beforeEach(async () => {
    setActivePinia(createPinia())
    const mockPlatform = createMockPlatform()
    setPlatform(mockPlatform)
    // 动态 import 确保 pinia 已激活
    const { useFileTreeStore } = await import('./fileTree')
    useFileTreeStore()
  })

  it('openFile - 打开文件后应添加到 openTabs 并设置为 activeTabPath', async () => {
    const { useFileTreeStore } = await import('./fileTree')
    const store = useFileTreeStore()

    await store.openFile('/project/src/index.ts')

    expect(store.openTabs).toHaveLength(1)
    expect(store.openTabs[0].path).toBe('/project/src/index.ts')
    expect(store.openTabs[0].name).toBe('index.ts')
    expect(store.openTabs[0].content).toBe('# Test Content')
    expect(store.openTabs[0].modified).toBe(false)
    expect(store.activeTabPath).toBe('/project/src/index.ts')
  })

  it('openFile - 重复打开同一文件只应切换到该 tab，不重复添加', async () => {
    const { useFileTreeStore } = await import('./fileTree')
    const store = useFileTreeStore()

    await store.openFile('/project/src/index.ts')
    await store.openFile('/project/src/index.ts')

    expect(store.openTabs).toHaveLength(1)
    expect(store.activeTabPath).toBe('/project/src/index.ts')
  })

  it('saveFile - 应调用 platform.fs.writeFile 并清除 modified 状态', async () => {
    const mockPlatform = createMockPlatform()
    setPlatform(mockPlatform)
    const { useFileTreeStore } = await import('./fileTree')
    const store = useFileTreeStore()

    await store.openFile('/project/src/main.ts')
    store.updateContent('/project/src/main.ts', '// updated content')

    expect(store.openTabs[0].modified).toBe(true)

    await store.saveFile('/project/src/main.ts')

    expect(mockPlatform.fs.writeFile).toHaveBeenCalledWith(
      '/project/src/main.ts',
      '// updated content'
    )
    expect(store.openTabs[0].modified).toBe(false)
  })

  it('closeTab - 应从 openTabs 中移除并更新 activeTabPath', async () => {
    const { useFileTreeStore } = await import('./fileTree')
    const store = useFileTreeStore()

    await store.openFile('/project/src/a.ts')
    await store.openFile('/project/src/b.ts')

    expect(store.openTabs).toHaveLength(2)
    expect(store.activeTabPath).toBe('/project/src/b.ts')

    store.closeTab('/project/src/b.ts')

    expect(store.openTabs).toHaveLength(1)
    expect(store.activeTabPath).toBe('/project/src/a.ts')
  })

  it('closeTab - 关闭最后一个 tab 后 activeTabPath 应为 null', async () => {
    const { useFileTreeStore } = await import('./fileTree')
    const store = useFileTreeStore()

    await store.openFile('/project/src/only.ts')
    store.closeTab('/project/src/only.ts')

    expect(store.openTabs).toHaveLength(0)
    expect(store.activeTabPath).toBeNull()
  })

  it('updateContent - 更改内容后 modified 应为 true，恢复原内容后为 false', async () => {
    const { useFileTreeStore } = await import('./fileTree')
    const store = useFileTreeStore()

    await store.openFile('/project/src/utils.ts')
    const originalContent = store.openTabs[0].content

    store.updateContent('/project/src/utils.ts', '// changed')
    expect(store.openTabs[0].modified).toBe(true)

    // 恢复原内容
    store.updateContent('/project/src/utils.ts', originalContent)
    expect(store.openTabs[0].modified).toBe(false)
  })
})
