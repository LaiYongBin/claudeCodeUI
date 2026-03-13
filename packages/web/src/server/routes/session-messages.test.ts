/**
 * @vitest-environment node
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'

vi.mock('fs/promises')
vi.mock('os')

import * as fsPromises from 'fs/promises'
import * as osModule from 'os'
import { readSessionMessages } from './sessions-handler'

const mockedFs = vi.mocked(fsPromises)
const mockedOs = vi.mocked(osModule)

// 构建一个 JSONL 行
function makeUserLine(text: string, sessionId = 'sess-001', timestamp = '2024-01-15T10:00:00.000Z') {
  return JSON.stringify({
    type: 'user',
    message: { role: 'user', content: [{ type: 'text', text }] },
    cwd: '/test/project',
    sessionId,
    timestamp,
  })
}

function makeAssistantLine(text: string, sessionId = 'sess-001', timestamp = '2024-01-15T10:00:05.000Z') {
  return JSON.stringify({
    type: 'assistant',
    message: { role: 'assistant', content: [{ type: 'text', text }] },
    sessionId,
    timestamp,
  })
}

describe('readSessionMessages()', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockedOs.homedir.mockReturnValue('/home/testuser')
  })

  it('找不到会话时返回空数组', async () => {
    mockedFs.readdir.mockResolvedValue([
      { name: '-Users-testuser-myapp', isDirectory: () => true } as any,
    ])
    mockedFs.readdir.mockImplementation(async (dir) => {
      const d = dir.toString()
      if (d.endsWith('projects')) {
        return [{ name: '-Users-testuser-myapp', isDirectory: () => true }] as any
      }
      return [{ name: 'other.jsonl', isDirectory: () => false }] as any
    })
    mockedFs.readFile.mockResolvedValue(
      makeUserLine('hello', 'different-session-id') as any
    )

    const result = await readSessionMessages('sess-001')
    expect(result).toEqual([])
  })

  it('返回用户和助手消息', async () => {
    mockedFs.readdir.mockImplementation(async (dir) => {
      const d = dir.toString()
      if (d.endsWith('projects')) {
        return [{ name: '-Users-testuser-myapp', isDirectory: () => true }] as any
      }
      return [{ name: 'session.jsonl', isDirectory: () => false }] as any
    })

    const lines = [
      makeUserLine('你好', 'sess-001'),
      makeAssistantLine('你好！有什么可以帮你的？', 'sess-001'),
    ].join('\n')
    mockedFs.readFile.mockResolvedValue(lines as any)

    const result = await readSessionMessages('sess-001')

    expect(result).toHaveLength(2)
    expect(result[0].role).toBe('user')
    expect(result[1].role).toBe('assistant')
  })

  it('消息包含 id、role、content、timestamp 字段', async () => {
    mockedFs.readdir.mockImplementation(async (dir) => {
      const d = dir.toString()
      if (d.endsWith('projects')) {
        return [{ name: '-Users-testuser-myapp', isDirectory: () => true }] as any
      }
      return [{ name: 'session.jsonl', isDirectory: () => false }] as any
    })

    mockedFs.readFile.mockResolvedValue(
      makeUserLine('测试消息', 'sess-001', '2024-01-15T10:00:00.000Z') as any
    )

    const result = await readSessionMessages('sess-001')

    expect(result[0]).toHaveProperty('id')
    expect(result[0]).toHaveProperty('role', 'user')
    expect(result[0]).toHaveProperty('content')
    expect(result[0]).toHaveProperty('timestamp')
    expect(result[0].content[0]).toEqual({ type: 'text', text: '测试消息' })
    expect(result[0].timestamp).toBe(new Date('2024-01-15T10:00:00.000Z').getTime())
  })

  it('跳过 isMeta: true 的行', async () => {
    mockedFs.readdir.mockImplementation(async (dir) => {
      const d = dir.toString()
      if (d.endsWith('projects')) {
        return [{ name: '-Users-testuser-myapp', isDirectory: () => true }] as any
      }
      return [{ name: 'session.jsonl', isDirectory: () => false }] as any
    })

    const lines = [
      JSON.stringify({ type: 'user', isMeta: true, message: { role: 'user', content: 'meta' }, sessionId: 'sess-001', timestamp: '2024-01-15T10:00:00.000Z' }),
      makeUserLine('真实消息', 'sess-001'),
    ].join('\n')
    mockedFs.readFile.mockResolvedValue(lines as any)

    const result = await readSessionMessages('sess-001')
    expect(result).toHaveLength(1)
    expect(result[0].content[0]).toEqual({ type: 'text', text: '真实消息' })
  })

  it('content 为纯字符串时包装为 TextContent', async () => {
    mockedFs.readdir.mockImplementation(async (dir) => {
      const d = dir.toString()
      if (d.endsWith('projects')) {
        return [{ name: '-Users-testuser-myapp', isDirectory: () => true }] as any
      }
      return [{ name: 'session.jsonl', isDirectory: () => false }] as any
    })

    mockedFs.readFile.mockResolvedValue(JSON.stringify({
      type: 'user',
      message: { role: 'user', content: '纯字符串消息' },
      sessionId: 'sess-001',
      timestamp: '2024-01-15T10:00:00.000Z',
    }) as any)

    const result = await readSessionMessages('sess-001')
    expect(result).toHaveLength(1)
    expect(result[0].content).toEqual([{ type: 'text', text: '纯字符串消息' }])
  })
})
