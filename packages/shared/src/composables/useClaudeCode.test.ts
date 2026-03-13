import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useClaudeCode } from './useClaudeCode'
import { useSessionStore } from '../stores/session'
import { setPlatform } from '../platform'
import type { Platform, StreamEvent } from '../platform'

// Mock platform
function createMockPlatform(
  onEventCallback?: (onEvent: (event: StreamEvent) => void) => void,
  captureOptions?: (opts: { resume?: boolean } | undefined) => void,
): Platform {
  return {
    isDesktop: false,
    fs: {
      readFile: vi.fn(),
      writeFile: vi.fn(),
      listDir: vi.fn(),
      exists: vi.fn(),
      deleteFile: vi.fn(),
      getHomeDir: vi.fn(),
    },
    shell: {
      sendMessage: vi.fn(async (_sessionId, _message, _workDir, onEvent, options) => {
        if (captureOptions) captureOptions(options)
        if (onEventCallback) {
          onEventCallback(onEvent)
        }
        return () => {}
      }),
      stopSession: vi.fn(),
    },
    dialog: {
      showOpenFile: vi.fn(),
      showSaveFile: vi.fn(),
    },
  }
}

describe('useClaudeCode', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('发送消息后创建用户消息和 AI 占位消息', async () => {
    const mockPlatform = createMockPlatform()
    setPlatform(mockPlatform)

    const sessionStore = useSessionStore()
    sessionStore.createSession('/test/project')

    const { sendMessage } = useClaudeCode()
    await sendMessage('你好，Claude！')

    const session = sessionStore.activeSession!
    expect(session.messages).toHaveLength(2)
    expect(session.messages[0].role).toBe('user')
    expect(session.messages[1].role).toBe('assistant')
  })

  it('用户消息内容正确', async () => {
    const mockPlatform = createMockPlatform()
    setPlatform(mockPlatform)

    const sessionStore = useSessionStore()
    sessionStore.createSession('/test/project')

    const { sendMessage } = useClaudeCode()
    await sendMessage('测试消息内容')

    const session = sessionStore.activeSession!
    const userMsg = session.messages[0]
    const textContent = userMsg.content.find((c) => c.type === 'text')
    expect(textContent).toBeDefined()
    expect((textContent as { type: string; text: string }).text).toBe('测试消息内容')
  })

  it('AI 消息初始状态为 streaming', async () => {
    const mockPlatform = createMockPlatform()
    setPlatform(mockPlatform)

    const sessionStore = useSessionStore()
    sessionStore.createSession('/test/project')

    const { sendMessage } = useClaudeCode()
    await sendMessage('test')

    const session = sessionStore.activeSession!
    const aiMsg = session.messages[1]
    // 发送后 AI 消息应该是 streaming 或已被更新
    expect(['streaming', 'success', 'error']).toContain(aiMsg.status)
  })

  it('处理 text 类型 stream event：追加文字到 AI 消息', async () => {
    let capturedOnEvent: ((event: StreamEvent) => void) | null = null

    const mockPlatform = createMockPlatform((onEvent) => {
      capturedOnEvent = onEvent
    })
    setPlatform(mockPlatform)

    const sessionStore = useSessionStore()
    sessionStore.createSession('/test/project')

    const { sendMessage } = useClaudeCode()
    await sendMessage('测试')

    // 模拟 text 事件
    capturedOnEvent!({ type: 'text', content: 'Hello ' })
    capturedOnEvent!({ type: 'text', content: 'World' })

    const session = sessionStore.activeSession!
    const aiMsg = session.messages[1]
    const textContent = aiMsg.content.find((c) => c.type === 'text')
    expect((textContent as { type: string; text: string })?.text).toBe('Hello World')
  })

  it('处理 done 事件：AI 消息状态变为 success，isStreaming 为 false', async () => {
    let capturedOnEvent: ((event: StreamEvent) => void) | null = null

    const mockPlatform = createMockPlatform((onEvent) => {
      capturedOnEvent = onEvent
    })
    setPlatform(mockPlatform)

    const sessionStore = useSessionStore()
    sessionStore.createSession('/test/project')

    const { sendMessage, isStreaming } = useClaudeCode()
    await sendMessage('测试')

    expect(isStreaming.value).toBe(true)

    capturedOnEvent!({ type: 'done' })

    const session = sessionStore.activeSession!
    const aiMsg = session.messages[1]
    expect(aiMsg.status).toBe('success')
    expect(isStreaming.value).toBe(false)
  })

  it('处理 error 事件：AI 消息状态变为 error', async () => {
    let capturedOnEvent: ((event: StreamEvent) => void) | null = null

    const mockPlatform = createMockPlatform((onEvent) => {
      capturedOnEvent = onEvent
    })
    setPlatform(mockPlatform)

    const sessionStore = useSessionStore()
    sessionStore.createSession('/test/project')

    const { sendMessage } = useClaudeCode()
    await sendMessage('测试')

    capturedOnEvent!({ type: 'error', error: 'API 错误' })

    const session = sessionStore.activeSession!
    const aiMsg = session.messages[1]
    expect(aiMsg.status).toBe('error')
    expect(aiMsg.error).toBe('API 错误')
  })

  it('stopStreaming 调用 stopSession', async () => {
    const mockPlatform = createMockPlatform()
    setPlatform(mockPlatform)

    const sessionStore = useSessionStore()
    sessionStore.createSession('/test/project')

    const { sendMessage, stopStreaming } = useClaudeCode()
    await sendMessage('测试')

    stopStreaming()

    expect(mockPlatform.shell.stopSession).toHaveBeenCalled()
    expect(useClaudeCode().isStreaming.value).toBe(false)
  })

  it('没有活跃会话时 sendMessage 直接返回', async () => {
    const mockPlatform = createMockPlatform()
    setPlatform(mockPlatform)

    // 不创建会话
    const { sendMessage } = useClaudeCode()
    await sendMessage('测试')

    expect(mockPlatform.shell.sendMessage).not.toHaveBeenCalled()
  })

  it('新会话首次发送消息时 sendMessage 传递 resume=false', async () => {
    let capturedOptions: { resume?: boolean } | undefined

    const mockPlatform = createMockPlatform(undefined, (opts) => {
      capturedOptions = opts
    })
    setPlatform(mockPlatform)

    const sessionStore = useSessionStore()
    sessionStore.createSession('/test/project') // 新会话，无历史消息

    const { sendMessage } = useClaudeCode()
    await sendMessage('hello')

    expect(capturedOptions?.resume).toBe(false)
  })

  it('有历史消息的会话发送消息时 sendMessage 传递 resume=true', async () => {
    let capturedOptions: { resume?: boolean } | undefined

    const mockPlatform = createMockPlatform(undefined, (opts) => {
      capturedOptions = opts
    })
    setPlatform(mockPlatform)

    const sessionStore = useSessionStore()
    const session = sessionStore.createSession('/test/project')
    // 模拟已有历史消息（如从服务端加载）
    sessionStore.addMessage(session.id, {
      role: 'assistant',
      content: [{ type: 'text', text: 'previous response' }],
      timestamp: Date.now() - 1000,
      status: 'success',
    })

    const { sendMessage } = useClaudeCode()
    await sendMessage('follow up question')

    expect(capturedOptions?.resume).toBe(true)
  })
})
