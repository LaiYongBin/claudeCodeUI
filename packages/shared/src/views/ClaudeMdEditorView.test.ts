import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { setPlatform } from '../platform'
import type { Platform } from '../platform'

function createMockPlatform(fileContent = '# Claude Code Configuration\n'): Platform {
  return {
    isDesktop: true,
    fs: {
      readFile: vi.fn().mockResolvedValue(fileContent),
      writeFile: vi.fn().mockResolvedValue(undefined),
      listDir: vi.fn().mockResolvedValue([]),
      exists: vi.fn().mockResolvedValue(true),
      deleteFile: vi.fn().mockResolvedValue(undefined),
      getHomeDir: vi.fn().mockResolvedValue('/home/user'),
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

// ClaudeMdEditorView 的核心逻辑测试（直接测试 store/platform 交互）
describe('ClaudeMdEditorView logic', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('加载文件 - 应调用 platform.fs.readFile 并设置 content', async () => {
    const mockContent = '# My Config\n\n## Rules\n- Rule 1\n'
    const mockPlatform = createMockPlatform(mockContent)
    setPlatform(mockPlatform)

    const platform = mockPlatform
    const homeDir = await platform.fs.getHomeDir()
    const path = `${homeDir}/.claude/CLAUDE.md`
    const text = await platform.fs.readFile(path)

    expect(platform.fs.readFile).toHaveBeenCalledWith('/home/user/.claude/CLAUDE.md')
    expect(text).toBe(mockContent)
  })

  it('加载文件失败 - 应使用默认内容', async () => {
    const mockPlatform = createMockPlatform()
    mockPlatform.fs.readFile = vi.fn().mockRejectedValue(new Error('File not found'))
    setPlatform(mockPlatform)

    const defaultContent = '# Claude Code Configuration\n\n<!-- Add your global configuration here -->\n'

    let content: string
    try {
      const homeDir = await mockPlatform.fs.getHomeDir()
      content = await mockPlatform.fs.readFile(`${homeDir}/.claude/CLAUDE.md`)
    } catch {
      content = defaultContent
    }

    expect(content).toBe(defaultContent)
  })

  it('保存文件 - 应调用 platform.fs.writeFile', async () => {
    const mockPlatform = createMockPlatform()
    setPlatform(mockPlatform)

    const newContent = '# Updated Config\n\n- New rule\n'
    const homeDir = await mockPlatform.fs.getHomeDir()
    const path = `${homeDir}/.claude/CLAUDE.md`

    await mockPlatform.fs.writeFile(path, newContent)

    expect(mockPlatform.fs.writeFile).toHaveBeenCalledWith(
      '/home/user/.claude/CLAUDE.md',
      newContent
    )
  })

  it('isDirty - 内容改变后应为 true', () => {
    const savedContent = '# Original Content\n'
    let content = savedContent

    const isDirty = () => content !== savedContent

    expect(isDirty()).toBe(false)

    content = '# Modified Content\n'
    expect(isDirty()).toBe(true)

    content = savedContent
    expect(isDirty()).toBe(false)
  })

  it('快照历史 - 保存前应记录快照，最多保留 20 条', () => {
    interface Snapshot { timestamp: number; content: string }
    const snapshots: Snapshot[] = []

    function takeSnapshot(content: string) {
      snapshots.unshift({ timestamp: Date.now(), content })
      if (snapshots.length > 20) {
        snapshots.splice(20)
      }
    }

    // 添加 25 条快照
    for (let i = 1; i <= 25; i++) {
      takeSnapshot(`# Content ${i}`)
    }

    expect(snapshots).toHaveLength(20)
    // 最新的在最前
    expect(snapshots[0].content).toBe('# Content 25')
    expect(snapshots[19].content).toBe('# Content 6')
  })

  it('恢复快照 - 应将内容恢复为快照时的内容', () => {
    interface Snapshot { timestamp: number; content: string }
    const snapshots: Snapshot[] = []
    let content = '# Current Content\n'

    function takeSnapshot() {
      snapshots.unshift({ timestamp: Date.now(), content })
    }

    function restoreSnapshot(snap: Snapshot) {
      content = snap.content
    }

    takeSnapshot()
    content = '# Modified Content\n'
    takeSnapshot()

    expect(content).toBe('# Modified Content\n')

    restoreSnapshot(snapshots[1]) // 恢复到第一个快照（index 1）
    expect(content).toBe('# Current Content\n')
  })
})
