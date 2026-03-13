/**
 * @vitest-environment node
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'

// Mock fs/promises 和 os（必须在 import 模块之前声明）
vi.mock('fs/promises')
vi.mock('os')

// 在 mock 之后导入被测模块
import * as fsPromises from 'fs/promises'
import * as osModule from 'os'
import { readSessions, createSession } from './sessions-handler'

const mockedFs = vi.mocked(fsPromises)
const mockedOs = vi.mocked(osModule)

describe('readSessions()', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockedOs.homedir.mockReturnValue('/home/testuser')
  })

  it('当 ~/.claude/projects 目录不存在时，返回空数组', async () => {
    const notFoundError = Object.assign(new Error('ENOENT'), { code: 'ENOENT' })
    mockedFs.readdir.mockRejectedValue(notFoundError)

    const result = await readSessions()
    expect(Array.isArray(result)).toBe(true)
    expect(result).toHaveLength(0)
  })

  it('返回的每个会话都包含必填字段', async () => {
    mockedFs.readdir.mockImplementation(async (dirPath) => {
      const p = dirPath.toString()
      if (p.endsWith('projects')) {
        return [{ name: '-Users-testuser-projects-myapp', isDirectory: () => true }] as any
      }
      return [{ name: 'session1.jsonl', isDirectory: () => false }] as any
    })

    const jsonlContent = [
      JSON.stringify({
        type: 'user',
        message: { role: 'user', content: [{ type: 'text', text: '请帮我写一个函数' }] },
        cwd: '/Users/testuser/projects/myapp',
        sessionId: 'test-session-001',
        timestamp: '2024-01-15T10:00:00.000Z',
      }),
      JSON.stringify({
        type: 'assistant',
        message: { role: 'assistant', content: 'OK' },
        cwd: '/Users/testuser/projects/myapp',
        sessionId: 'test-session-001',
        timestamp: '2024-01-15T10:00:05.000Z',
      }),
    ].join('\n')

    mockedFs.readFile.mockResolvedValue(jsonlContent as any)
    mockedFs.stat.mockResolvedValue({ mtimeMs: 1705316405000 } as any)

    const result = await readSessions()

    expect(Array.isArray(result)).toBe(true)
    expect(result.length).toBeGreaterThan(0)

    const session = result[0]
    expect(session).toHaveProperty('id')
    expect(session).toHaveProperty('workDir')
    expect(session).toHaveProperty('projectName')
    expect(session).toHaveProperty('title')
    expect(session).toHaveProperty('updatedAt')
    expect(session).toHaveProperty('createdAt')
    expect(session).toHaveProperty('messageCount')
  })

  it('会话按 updatedAt 降序排列', async () => {
    mockedFs.readdir.mockImplementation(async (dirPath) => {
      const p = dirPath.toString()
      if (p.endsWith('projects')) {
        return [
          { name: '-Users-testuser-projects-alpha', isDirectory: () => true },
          { name: '-Users-testuser-projects-beta', isDirectory: () => true },
        ] as any
      }
      return [{ name: 'session.jsonl', isDirectory: () => false }] as any
    })

    mockedFs.readFile.mockImplementation(async (filePath) => {
      const p = filePath.toString()
      if (p.includes('alpha')) {
        return JSON.stringify({
          type: 'user',
          message: { role: 'user', content: [{ type: 'text', text: '旧消息' }] },
          cwd: '/Users/testuser/projects/alpha',
          sessionId: 'session-old-001',
          timestamp: '2024-01-10T10:00:00.000Z',
        }) as any
      }
      return JSON.stringify({
        type: 'user',
        message: { role: 'user', content: [{ type: 'text', text: '新消息' }] },
        cwd: '/Users/testuser/projects/beta',
        sessionId: 'session-new-002',
        timestamp: '2024-01-20T10:00:00.000Z',
      }) as any
    })

    mockedFs.stat.mockImplementation(async (filePath) => {
      const p = filePath.toString()
      if (p.includes('alpha')) return { mtimeMs: 1704880800000 } as any
      return { mtimeMs: 1705744800000 } as any
    })

    const result = await readSessions()

    expect(result.length).toBeGreaterThanOrEqual(2)
    for (let i = 0; i < result.length - 1; i++) {
      expect(result[i].updatedAt).toBeGreaterThanOrEqual(result[i + 1].updatedAt)
    }
  })

  it('读取失败的文件被跳过，不影响其他结果', async () => {
    mockedFs.readdir.mockImplementation(async (dirPath) => {
      const p = dirPath.toString()
      if (p.endsWith('projects')) {
        return [
          { name: '-Users-testuser-projects-good', isDirectory: () => true },
          { name: '-Users-testuser-projects-bad', isDirectory: () => true },
        ] as any
      }
      return [{ name: 'session.jsonl', isDirectory: () => false }] as any
    })

    mockedFs.readFile.mockImplementation(async (filePath) => {
      const p = filePath.toString()
      if (p.includes('bad')) throw new Error('Permission denied')
      return JSON.stringify({
        type: 'user',
        message: { role: 'user', content: [{ type: 'text', text: '正常消息' }] },
        cwd: '/Users/testuser/projects/good',
        sessionId: 'session-good-001',
        timestamp: '2024-01-15T10:00:00.000Z',
      }) as any
    })

    mockedFs.stat.mockResolvedValue({ mtimeMs: 1705316400000 } as any)

    const result = await readSessions()

    expect(Array.isArray(result)).toBe(true)
    // 不应抛出异常，且至少有 good 会话
    expect(result.some((s) => s.id === 'session-good-001')).toBe(true)
  })

  it('跳过 isMeta: true 的行，使用第一条非 meta 用户消息作为标题', async () => {
    mockedFs.readdir.mockImplementation(async (dirPath) => {
      const p = dirPath.toString()
      if (p.endsWith('projects')) {
        return [{ name: '-Users-testuser-projects-app', isDirectory: () => true }] as any
      }
      return [{ name: 'session.jsonl', isDirectory: () => false }] as any
    })

    const lines = [
      JSON.stringify({
        type: 'user',
        isMeta: true,
        message: { role: 'user', content: [{ type: 'text', text: '元数据消息，不应作为标题' }] },
        cwd: '/Users/testuser/projects/app',
        sessionId: 'session-meta-001',
        timestamp: '2024-01-15T09:00:00.000Z',
      }),
      JSON.stringify({
        type: 'user',
        message: { role: 'user', content: [{ type: 'text', text: '真正的第一条消息' }] },
        cwd: '/Users/testuser/projects/app',
        sessionId: 'session-meta-001',
        timestamp: '2024-01-15T10:00:00.000Z',
      }),
    ].join('\n')

    mockedFs.readFile.mockResolvedValue(lines as any)
    mockedFs.stat.mockResolvedValue({ mtimeMs: 1705316400000 } as any)

    const result = await readSessions()

    expect(result.length).toBeGreaterThan(0)
    expect(result[0].title).not.toBe('元数据消息，不应作为标题')
    expect(result[0].title).toBe('真正的第一条消息')
  })

  it('title 超过50字符时被截断', async () => {
    mockedFs.readdir.mockImplementation(async (dirPath) => {
      const p = dirPath.toString()
      if (p.endsWith('projects')) {
        return [{ name: '-Users-testuser-projects-app', isDirectory: () => true }] as any
      }
      return [{ name: 'session.jsonl', isDirectory: () => false }] as any
    })

    const longText = '这是一条非常非常非常非常非常非常非常非常非常非常非常长的用户消息，超过了五十个字符的限制'
    mockedFs.readFile.mockResolvedValue(JSON.stringify({
      type: 'user',
      message: { role: 'user', content: [{ type: 'text', text: longText }] },
      cwd: '/Users/testuser/projects/app',
      sessionId: 'session-long-001',
      timestamp: '2024-01-15T10:00:00.000Z',
    }) as any)
    mockedFs.stat.mockResolvedValue({ mtimeMs: 1705316400000 } as any)

    const result = await readSessions()

    expect(result.length).toBeGreaterThan(0)
    expect(result[0].title.length).toBeLessThanOrEqual(50)
  })

  it('content 为纯字符串时也能正确解析', async () => {
    mockedFs.readdir.mockImplementation(async (dirPath) => {
      const p = dirPath.toString()
      if (p.endsWith('projects')) {
        return [{ name: '-Users-testuser-projects-app', isDirectory: () => true }] as any
      }
      return [{ name: 'session.jsonl', isDirectory: () => false }] as any
    })

    mockedFs.readFile.mockResolvedValue(JSON.stringify({
      type: 'user',
      message: { role: 'user', content: '纯字符串内容' },
      cwd: '/Users/testuser/projects/app',
      sessionId: 'session-str-001',
      timestamp: '2024-01-15T10:00:00.000Z',
    }) as any)
    mockedFs.stat.mockResolvedValue({ mtimeMs: 1705316400000 } as any)

    const result = await readSessions()

    expect(result.length).toBeGreaterThan(0)
    expect(result[0].title).toBe('纯字符串内容')
  })

  it('projectName 为 workDir 的最后一个目录名', async () => {
    mockedFs.readdir.mockImplementation(async (dirPath) => {
      const p = dirPath.toString()
      if (p.endsWith('projects')) {
        return [{ name: '-Users-testuser-projects-myrepo', isDirectory: () => true }] as any
      }
      return [{ name: 'session.jsonl', isDirectory: () => false }] as any
    })

    mockedFs.readFile.mockResolvedValue(JSON.stringify({
      type: 'user',
      message: { role: 'user', content: [{ type: 'text', text: '测试' }] },
      cwd: '/Users/testuser/projects/myrepo',
      sessionId: 'session-proj-001',
      timestamp: '2024-01-15T10:00:00.000Z',
    }) as any)
    mockedFs.stat.mockResolvedValue({ mtimeMs: 1705316400000 } as any)

    const result = await readSessions()

    expect(result.length).toBeGreaterThan(0)
    expect(result[0].projectName).toBe('myrepo')
    expect(result[0].workDir).toBe('/Users/testuser/projects/myrepo')
  })
})

describe('createSession()', () => {
  it('返回包含 id、workDir 和 projectName 的对象', () => {
    const result = createSession('/Users/testuser/projects/newapp')

    expect(result).toHaveProperty('id')
    expect(result).toHaveProperty('workDir', '/Users/testuser/projects/newapp')
    expect(result).toHaveProperty('projectName', 'newapp')
    expect(typeof result.id).toBe('string')
    expect(result.id.length).toBeGreaterThan(0)
  })

  it('每次调用生成不同的 id', () => {
    const r1 = createSession('/Users/testuser/projects/app')
    const r2 = createSession('/Users/testuser/projects/app')
    expect(r1.id).not.toBe(r2.id)
  })
})
