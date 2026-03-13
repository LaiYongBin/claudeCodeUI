import { describe, it, expect } from 'vitest'

describe('应用启动冒烟测试', () => {
  it('能从 @claude-code-ui/shared 导入 setupI18n', async () => {
    const { setupI18n } = await import('@claude-code-ui/shared')
    expect(typeof setupI18n).toBe('function')
  })

  it('能从 @claude-code-ui/shared 导入 setPlatform', async () => {
    const { setPlatform } = await import('@claude-code-ui/shared')
    expect(typeof setPlatform).toBe('function')
  })

  it('能从 @claude-code-ui/shared 导入 useAuthStore', async () => {
    const { useAuthStore } = await import('@claude-code-ui/shared')
    expect(typeof useAuthStore).toBe('function')
  })

  it('能从 @claude-code-ui/shared 导入 useThemeStore', async () => {
    const { useThemeStore } = await import('@claude-code-ui/shared')
    expect(typeof useThemeStore).toBe('function')
  })

  it('能从 @claude-code-ui/shared 导入 renderMarkdown', async () => {
    const { renderMarkdown } = await import('@claude-code-ui/shared')
    expect(typeof renderMarkdown).toBe('function')
  })
})
