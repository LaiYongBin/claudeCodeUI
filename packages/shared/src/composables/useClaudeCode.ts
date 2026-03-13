import { ref } from 'vue'
import { getPlatform } from '../platform'
import { useSessionStore } from '../stores/session'
import { useAuthStore } from '../stores/auth'
import { useWhitelistStore } from '../stores/whitelist'
import { useI18nStore } from '../stores/i18n'
import { injectLanguageInstruction } from '../utils/language-injector'
import { generateId } from '../utils'
import type { StreamEvent } from '../platform'
import type { Attachment, TextContent, ImageContent, MessageContent, ToolUseContent, CommandConfirmRequest, ToolCall } from '../types'

type StopFn = () => void

export function useClaudeCode() {
  const sessionStore = useSessionStore()
  const authStore = useAuthStore()
  const whitelistStore = useWhitelistStore()
  const i18nStore = useI18nStore()

  const isStreaming = ref(false)
  const pendingConfirm = ref<CommandConfirmRequest | null>(null)

  // 当前停止函数
  let currentStopFn: StopFn | null = null

  function buildContent(content: string, attachments: Attachment[]): MessageContent[] {
    const items: MessageContent[] = []

    // 添加图片附件
    for (const attachment of attachments) {
      if (attachment.type === 'image' && attachment.data && attachment.mimeType) {
        const imageContent: ImageContent = {
          type: 'image',
          data: attachment.data,
          mimeType: attachment.mimeType,
        }
        items.push(imageContent)
      }
    }

    // 添加文本内容
    if (content.trim()) {
      items.push({ type: 'text', text: content })
    }

    return items
  }

  async function sendMessage(content: string, attachments: Attachment[] = []) {
    const session = sessionStore.activeSession
    if (!session) return

    const platform = getPlatform()

    // 发送前判断是否需要 resume（有历史消息则续写）
    const resume = session.messages.length > 0

    // 构建用户消息内容（含附件）
    const userContentItems = buildContent(content, attachments)

    // 如果没有内容，不发送
    if (userContentItems.length === 0) return

    // 添加用户消息
    sessionStore.addMessage(session.id, {
      role: 'user',
      content: userContentItems,
      timestamp: Date.now(),
      status: 'success',
    })

    // 添加 AI 响应占位
    const aiMsg = sessionStore.addMessage(session.id, {
      role: 'assistant',
      content: [],
      timestamp: Date.now(),
      status: 'streaming',
      streamStartTime: Date.now(),
      toolCalls: [],
    })

    isStreaming.value = true

    // 注入语言指令
    const finalMessage = injectLanguageInstruction(content, i18nStore.locale)

    // 构建 env（认证信息）- 通过 platform 层传递
    // authStore.token 和 authStore.baseUrl 可供 platform 层使用
    void authStore

    try {
      const stopFn = await platform.shell.sendMessage(
        session.id,
        finalMessage,
        session.workDir,
        (event) => handleStreamEvent(session.id, aiMsg.id, event),
        { resume },
      )
      currentStopFn = stopFn
      return stopFn
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : '发送消息失败'
      sessionStore.updateMessage(session.id, aiMsg.id, {
        status: 'error',
        error: errorMsg,
      })
      isStreaming.value = false
    }
  }

  function handleStreamEvent(sessionId: string, msgId: string, event: StreamEvent) {
    const session = sessionStore.sessions.find((s) => s.id === sessionId)
    if (!session) return

    switch (event.type) {
      case 'text':
      case 'content': {
        // 追加文字到消息
        const msg = session.messages.find((m) => m.id === msgId)
        if (!msg) return

        let textToAppend = ''

        if (typeof event.content === 'string') {
          textToAppend = event.content
        } else if (
          event.content &&
          typeof event.content === 'object' &&
          'type' in (event.content as Record<string, unknown>)
        ) {
          // Claude stream-json 格式
          const c = event.content as Record<string, unknown>
          if (c.type === 'content_block_delta') {
            const delta = c.delta as Record<string, unknown> | undefined
            if (delta?.type === 'text_delta' && typeof delta.text === 'string') {
              textToAppend = delta.text
            }
          } else if (c.type === 'message_start' || c.type === 'content_block_start') {
            // 忽略这些初始化事件
            return
          } else if (c.type === 'message_stop' || c.type === 'content_block_stop') {
            // 消息完成由 done/end 事件处理
            return
          }
        }

        if (!textToAppend) return

        // 找到或创建 text content
        const textContentIndex = msg.content.findIndex((c): c is TextContent => c.type === 'text')
        if (textContentIndex >= 0) {
          const updatedContent = [...msg.content]
          const existingText = updatedContent[textContentIndex] as TextContent
          updatedContent[textContentIndex] = {
            type: 'text',
            text: existingText.text + textToAppend,
          }
          sessionStore.updateMessage(sessionId, msgId, { content: updatedContent })
        } else {
          sessionStore.updateMessage(sessionId, msgId, {
            content: [...msg.content, { type: 'text', text: textToAppend }],
          })
        }
        break
      }

      case 'tool_use': {
        // 记录工具调用到 message.toolCalls
        const toolContent = event.content as Partial<ToolUseContent> | undefined
        const toolName = toolContent?.name ?? String(event.content ?? '')

        const msg = session.messages.find((m) => m.id === msgId)
        if (msg) {
          const toolCall: ToolCall = {
            id: generateId(),
            name: toolName,
            input: toolContent?.input,
            startTime: Date.now(),
          }
          sessionStore.updateMessage(sessionId, msgId, {
            toolCalls: [...(msg.toolCalls ?? []), toolCall],
          })
        }

        // 白名单检查
        if (!whitelistStore.isWhitelisted(toolName)) {
          pendingConfirm.value = {
            id: generateId(),
            sessionId,
            command: toolName,
            workDir: session.workDir,
            risk: assessRisk(toolName),
          }
        }
        break
      }

      case 'tool_result': {
        // 将结果填入最近一个未完成的 toolCall
        const msg = session.messages.find((m) => m.id === msgId)
        if (msg && msg.toolCalls && msg.toolCalls.length > 0) {
          const toolCalls = [...msg.toolCalls]
          const lastIdx = toolCalls.reduceRight((found, _, i) =>
            found === -1 && toolCalls[i].endTime === undefined ? i : found, -1)
          if (lastIdx >= 0) {
            const resultContent = event.content as { output: unknown; isError: boolean } | undefined
            toolCalls[lastIdx] = {
              ...toolCalls[lastIdx],
              result: String(resultContent?.output ?? ''),
              isError: resultContent?.isError ?? false,
              endTime: Date.now(),
            }
            sessionStore.updateMessage(sessionId, msgId, { toolCalls })
          }
        }
        break
      }

      case 'error': {
        sessionStore.updateMessage(sessionId, msgId, {
          status: 'error',
          error: event.error ?? '发生未知错误',
        })
        isStreaming.value = false
        break
      }

      case 'done':
      case 'end': {
        sessionStore.updateMessage(sessionId, msgId, { status: 'success' })
        isStreaming.value = false
        currentStopFn = null
        // 自动生成标题（取第一条用户消息内容截断）
        if (session.title === '新会话') {
          const firstUserMsg = session.messages.find((m) => m.role === 'user')
          if (firstUserMsg) {
            const textItem = firstUserMsg.content.find((c): c is TextContent => c.type === 'text')
            if (textItem) {
              const title = textItem.text.slice(0, 40) + (textItem.text.length > 40 ? '...' : '')
              sessionStore.updateSessionTitle(sessionId, title)
            }
          }
        }
        break
      }

      default:
        break
    }
  }

  function assessRisk(command: string): 'low' | 'medium' | 'high' {
    const highRiskPatterns = ['rm ', 'sudo ', 'chmod ', 'chown ', 'mkfs', 'dd ', 'format']
    const mediumRiskPatterns = ['npm install', 'pip install', 'curl ', 'wget ', 'git push']
    const lowerCmd = command.toLowerCase()

    if (highRiskPatterns.some((p) => lowerCmd.includes(p))) return 'high'
    if (mediumRiskPatterns.some((p) => lowerCmd.includes(p))) return 'medium'
    return 'low'
  }

  function stopStreaming() {
    const session = sessionStore.activeSession
    if (session) {
      getPlatform().shell.stopSession(session.id)
    }
    if (currentStopFn) {
      currentStopFn()
      currentStopFn = null
    }
    isStreaming.value = false
  }

  async function confirmCommand(_requestId: string, allow: boolean, addToWhitelist: boolean) {
    if (allow && addToWhitelist && pendingConfirm.value) {
      // 添加到白名单
      whitelistStore.addEntry(pendingConfirm.value.command, '用户在确认对话框中添加')
    }
    pendingConfirm.value = null
    // 若拒绝则停止当前 streaming
    if (!allow) {
      stopStreaming()
    }
  }

  return {
    isStreaming,
    pendingConfirm,
    sendMessage,
    stopStreaming,
    confirmCommand,
  }
}
