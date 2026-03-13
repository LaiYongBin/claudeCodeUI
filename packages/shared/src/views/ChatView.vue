<script setup lang="ts">
import { computed } from 'vue'
import { useSessionStore } from '../stores/session'
import { useClaudeCode } from '../composables/useClaudeCode'
import MessageList from '../components/chat/MessageList.vue'
import MessageInput from '../components/chat/MessageInput.vue'
import ProjectInfo from '../components/common/ProjectInfo.vue'
import CommandConfirmDialog from '../components/chat/CommandConfirmDialog.vue'
import type { Attachment } from '../types'

const sessionStore = useSessionStore()
const { isStreaming, pendingConfirm, sendMessage, stopStreaming, confirmCommand } = useClaudeCode()

const activeSession = computed(() => sessionStore.activeSession)

async function handleSend(content: string, attachments: Attachment[]) {
  await sendMessage(content, attachments)
}

function handleStop() {
  stopStreaming()
}

function handleRegenerate(_messageId: string) {
  // 取最后一条用户消息重新发送
  const session = activeSession.value
  if (!session) return
  const messages = session.messages
  const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')
  if (!lastUserMsg) return
  const textContent = lastUserMsg.content.find((c) => c.type === 'text')
  if (textContent && textContent.type === 'text') {
    sendMessage(textContent.text, [])
  }
}
</script>

<template>
  <div class="chat-view">
    <div class="chat-view__header">
      <!-- 项目信息：项目名 + 路径 -->
      <ProjectInfo :work-dir="activeSession?.workDir" />
      <!-- 会话标题 -->
      <h2>{{ activeSession?.title || '新会话' }}</h2>
    </div>
    <MessageList
      :messages="activeSession?.messages || []"
      :is-streaming="isStreaming"
      @regenerate="handleRegenerate"
    />
    <MessageInput
      :disabled="!activeSession"
      :is-streaming="isStreaming"
      @send="handleSend"
      @stop="handleStop"
    />
    <!-- 命令确认对话框 -->
    <CommandConfirmDialog
      :request="pendingConfirm"
      @confirm="confirmCommand"
    />
  </div>
</template>
