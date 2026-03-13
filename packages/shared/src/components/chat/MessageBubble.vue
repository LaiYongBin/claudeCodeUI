<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, watch } from 'vue'
import type { Message, TextContent, ToolCall } from '../../types'
import { formatTimestamp } from '../../utils'
import { renderMarkdown } from '../../utils/markdown'

const props = defineProps<{
  message: Message
  isLast?: boolean
}>()

const emit = defineEmits<{
  regenerate: []
}>()

const isUser = computed(() => props.message.role === 'user')
const isAssistant = computed(() => props.message.role === 'assistant')

const isStreaming = computed(() => props.message.status === 'streaming')
const isSending = computed(() => props.message.status === 'sending')
const isError = computed(() => props.message.status === 'error')

// 提取纯文本内容
const textContent = computed(() => {
  const texts = props.message.content
    .filter((c): c is TextContent => c.type === 'text')
    .map((c) => c.text)
    .join('')
  return texts
})

// 渲染后的 HTML（AI 消息用 Markdown，用户消息转义）
const renderedContent = computed(() => {
  if (isAssistant.value) {
    return renderMarkdown(textContent.value)
  }
  return escapeHtml(textContent.value)
})

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
    .replace(/\n/g, '<br>')
}

// ===== 工具调用 =====
const toolCalls = computed<ToolCall[]>(() => props.message.toolCalls ?? [])
const hasToolCalls = computed(() => toolCalls.value.length > 0)
const completedToolCalls = computed(() => toolCalls.value.filter((t) => t.endTime !== undefined))
const currentTool = computed(() => {
  // 最后一个还没结束的工具调用
  const arr = toolCalls.value
  for (let i = arr.length - 1; i >= 0; i--) {
    if (arr[i].endTime === undefined) return arr[i]
  }
  return null
})

// 是否显示流式过程中的进度区域（streaming 且无文本内容时）
const showStreamingProgress = computed(
  () => isAssistant.value && isStreaming.value && !textContent.value,
)

// 跳过完全空白的 assistant 消息（工具调用已用 toolCalls 追踪，不在 content 中）
// 同样跳过 user 消息中仅含 tool_result/tool_use 的行（Claude API 内部格式）
const shouldRender = computed(() => {
  if (isUser.value) {
    // user 消息只有 text / image / file 才对用户可见
    return props.message.content.some(
      (c) => c.type === 'text' || c.type === 'image' || c.type === 'file',
    )
  }
  if (isSending.value || isStreaming.value || isError.value) return true
  if (textContent.value) return true
  if (hasToolCalls.value) return true
  return false
})

// ===== 耗时计时 =====
const elapsedMs = ref(0)
let timer: ReturnType<typeof setInterval> | null = null

function startTimer() {
  stopTimer()
  const start = props.message.streamStartTime ?? Date.now()
  timer = setInterval(() => {
    elapsedMs.value = Date.now() - start
  }, 100)
}

function stopTimer() {
  if (timer !== null) {
    clearInterval(timer)
    timer = null
  }
}

// 当消息变为 streaming 时启动计时，完成时停止
watch(
  () => props.message.status,
  (status) => {
    if (status === 'streaming') {
      startTimer()
    } else {
      stopTimer()
      // 显示最终耗时
      if (props.message.streamStartTime) {
        elapsedMs.value = Date.now() - props.message.streamStartTime
      }
    }
  },
  { immediate: true },
)

onUnmounted(stopTimer)

const elapsedText = computed(() => {
  const s = elapsedMs.value / 1000
  return s < 60 ? `${s.toFixed(1)}s` : `${Math.floor(s / 60)}m${Math.floor(s % 60)}s`
})

// ===== 查看过程折叠面板 =====
const showProcess = ref(false)

function formatDuration(call: ToolCall): string {
  if (!call.endTime) return '进行中...'
  const ms = call.endTime - call.startTime
  return ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(1)}s`
}

// ===== 复制 =====
const copied = ref(false)

function copyMessage() {
  navigator.clipboard.writeText(textContent.value).then(() => {
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1500)
  })
}

function handleRegenerate() {
  emit('regenerate')
}
</script>

<template>
  <div
    v-if="shouldRender"
    class="message-bubble-wrapper"
    :class="isUser ? 'message-bubble-wrapper--user' : 'message-bubble-wrapper--assistant'"
  >
    <div
      class="message-bubble"
      :class="isUser ? 'message-bubble--user' : 'message-bubble--assistant'"
    >
      <!-- 角色图标 -->
      <div
        class="message-bubble__avatar"
        :class="isUser ? 'message-bubble__avatar--user' : 'message-bubble__avatar--assistant'"
      >
        <svg v-if="isUser" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
        </svg>
        <svg v-else xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"/>
        </svg>
      </div>

      <!-- 消息内容 -->
      <div
        class="message-bubble__content"
        :class="[
          isUser ? 'message-bubble__content--user' : 'message-bubble__content--assistant',
          isError ? 'message-bubble__content--error' : '',
        ]"
      >
        <!-- sending 状态：旋转图标 -->
        <span v-if="isSending" class="message-bubble__sending">
          <svg class="spin" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 12a9 9 0 11-6.219-8.56"/>
          </svg>
        </span>

        <template v-else>
          <!-- 流式进度区（streaming 且尚无文本时） -->
          <div v-if="showStreamingProgress" class="stream-progress">
            <div class="stream-progress__indicator">
              <span class="stream-progress__dot" /><span class="stream-progress__dot" /><span class="stream-progress__dot" />
            </div>
            <div class="stream-progress__info">
              <span class="stream-progress__label">
                {{ currentTool ? `正在执行：${currentTool.name}` : '正在思考...' }}
              </span>
              <span class="stream-progress__meta">
                {{ elapsedText }}
                <template v-if="completedToolCalls.length > 0"> · {{ completedToolCalls.length }} 步完成</template>
              </span>
            </div>
          </div>

          <!-- 查看过程入口（streaming 中有文本时 OR 已完成时） -->
          <div
            v-if="hasToolCalls && (textContent || !isStreaming)"
            class="process-toggle"
          >
            <button class="process-toggle__btn" @click="showProcess = !showProcess">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline :points="showProcess ? '18 15 12 9 6 15' : '6 9 12 15 18 9'" />
              </svg>
              查看过程 ({{ toolCalls.length }} 步)
              <span class="process-toggle__time">{{ elapsedText }}</span>
            </button>

            <!-- 展开的工具调用列表 -->
            <div v-if="showProcess" class="process-list">
              <div
                v-for="(call, idx) in toolCalls"
                :key="call.id"
                class="process-item"
                :class="call.isError ? 'process-item--error' : 'process-item--ok'"
              >
                <span class="process-item__index">{{ idx + 1 }}</span>
                <span class="process-item__name">{{ call.name }}</span>
                <span class="process-item__duration">{{ formatDuration(call) }}</span>
                <svg v-if="call.isError" xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="currentColor" class="process-item__icon process-item__icon--err">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                </svg>
                <svg v-else-if="call.endTime" xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="process-item__icon process-item__icon--ok">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                <svg v-else xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="spin process-item__icon">
                  <path d="M21 12a9 9 0 11-6.219-8.56"/>
                </svg>
              </div>
            </div>
          </div>

          <!-- AI 消息：Markdown 渲染 -->
          <div v-if="isAssistant && textContent" class="markdown-content" v-html="renderedContent" />
          <!-- 用户消息：纯文本 -->
          <div v-else-if="!isAssistant" v-html="renderedContent" />

          <!-- 流式光标 -->
          <span v-if="isStreaming && textContent" class="streaming-cursor" />

          <!-- 错误提示 -->
          <div v-if="isError" class="message-bubble__error-text">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
            </svg>
            {{ message.error || '发生错误，请重试' }}
          </div>
        </template>
      </div>
    </div>

    <!-- 时间戳 -->
    <div class="message-bubble__meta">
      <span class="message-bubble__time">{{ formatTimestamp(message.timestamp) }}</span>
    </div>

    <!-- 操作栏（悬停显示） -->
    <div class="message-bubble__actions">
      <button class="message-bubble__action-btn" @click="copyMessage" :title="copied ? '已复制' : '复制'">
        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
          <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
        </svg>
        {{ copied ? '已复制' : '复制' }}
      </button>

      <button v-if="isAssistant && isLast" class="message-bubble__action-btn" @click="handleRegenerate" title="重新生成">
        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="1 4 1 10 7 10"/>
          <path d="M3.51 15a9 9 0 1 0 .49-4.51"/>
        </svg>
        重新生成
      </button>

      <button v-if="isError" class="message-bubble__action-btn" @click="handleRegenerate" title="重试">
        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="1 4 1 10 7 10"/>
          <path d="M3.51 15a9 9 0 1 0 .49-4.51"/>
        </svg>
        重试
      </button>
    </div>
  </div>
</template>

<style scoped>
/* ===== 流式进度指示器 ===== */
.stream-progress {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.25rem 0;
  min-height: 32px;
}

.stream-progress__indicator {
  display: flex;
  gap: 4px;
  flex-shrink: 0;
}

.stream-progress__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color-primary, #6366f1);
  animation: thinking-bounce 1.2s ease-in-out infinite;
}

.stream-progress__dot:nth-child(1) { animation-delay: 0s; }
.stream-progress__dot:nth-child(2) { animation-delay: 0.2s; }
.stream-progress__dot:nth-child(3) { animation-delay: 0.4s; }

@keyframes thinking-bounce {
  0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
  40% { transform: translateY(-5px); opacity: 1; }
}

.stream-progress__info {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.stream-progress__label {
  font-size: 0.875rem;
  color: var(--color-text-primary, #e4e4e7);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.stream-progress__meta {
  font-size: 0.75rem;
  color: var(--color-text-muted, #71717a);
}

/* ===== 查看过程入口 ===== */
.process-toggle {
  margin-bottom: 0.5rem;
}

.process-toggle__btn {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  background: transparent;
  border: 1px solid var(--color-border, rgba(255,255,255,0.1));
  border-radius: 6px;
  color: var(--color-text-muted, #71717a);
  cursor: pointer;
  font-size: 0.75rem;
  padding: 0.2em 0.55em;
  transition: all 0.15s ease;
}

.process-toggle__btn:hover {
  color: var(--color-text-primary, #e4e4e7);
  border-color: var(--color-primary, #6366f1);
}

.process-toggle__time {
  color: var(--color-primary, #6366f1);
  font-size: 0.7rem;
  margin-left: 0.15rem;
}

/* ===== 工具调用列表 ===== */
.process-list {
  margin-top: 0.375rem;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 0.375rem 0.5rem;
  background: var(--color-bg, #0f0f17);
  border: 1px solid var(--color-border, rgba(255,255,255,0.08));
  border-radius: 6px;
}

.process-item {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.75rem;
  padding: 0.15rem 0;
}

.process-item__index {
  color: var(--color-text-muted, #52525b);
  min-width: 14px;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.process-item__name {
  flex: 1;
  font-family: 'JetBrains Mono', Consolas, monospace;
  font-size: 0.72rem;
  color: var(--color-text-primary, #e4e4e7);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.process-item__duration {
  font-size: 0.7rem;
  color: var(--color-text-muted, #71717a);
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
}

.process-item__icon {
  flex-shrink: 0;
}

.process-item__icon--ok {
  color: #34d399;
}

.process-item__icon--err {
  color: #f87171;
}
</style>
