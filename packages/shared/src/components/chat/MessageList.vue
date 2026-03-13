<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import type { Message } from '../../types'
import MessageBubble from './MessageBubble.vue'

const props = defineProps<{
  messages: Message[]
  isStreaming?: boolean
}>()

const emit = defineEmits<{
  regenerate: [messageId: string]
}>()

const listRef = ref<HTMLElement | null>(null)

// 自动滚动到最新消息
function scrollToBottom() {
  nextTick(() => {
    if (listRef.value) {
      listRef.value.scrollTop = listRef.value.scrollHeight
    }
  })
}

watch(
  () => props.messages,
  () => {
    scrollToBottom()
  },
  { deep: true },
)

watch(
  () => props.isStreaming,
  (val) => {
    if (val) scrollToBottom()
  },
)
</script>

<template>
  <div ref="listRef" class="message-list">
    <!-- 空状态 -->
    <div v-if="messages.length === 0" class="message-list__empty">
      <svg
        class="message-list__empty-icon"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 48 48"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
      >
        <circle cx="24" cy="24" r="20"/>
        <path d="M16 20h16M16 28h10"/>
      </svg>
      <p class="message-list__empty-title">开始与 Claude 对话</p>
      <p class="message-list__empty-desc">输入您的问题或请求，Claude 会为您提供帮助</p>
    </div>

    <!-- 消息列表 -->
    <template v-else>
      <MessageBubble
        v-for="(msg, index) in messages"
        :key="msg.id"
        :message="msg"
        :is-last="index === messages.length - 1"
        @regenerate="emit('regenerate', msg.id)"
      />

      <!-- thinking 指示器（流式进行中且最后一条是用户消息时显示） -->
      <div
        v-if="isStreaming && messages.length > 0 && messages[messages.length - 1].role === 'user'"
        class="thinking-indicator"
      >
        <div class="thinking-indicator__dots">
          <div class="thinking-indicator__dot" />
          <div class="thinking-indicator__dot" />
          <div class="thinking-indicator__dot" />
        </div>
        <span>Claude 正在思考...</span>
      </div>
    </template>
  </div>
</template>
