<script setup lang="ts">
import { ref, computed, nextTick } from 'vue'
import type { Attachment } from '../../types'

const props = defineProps<{
  disabled?: boolean
  isStreaming?: boolean
  placeholder?: string
}>()

const emit = defineEmits<{
  send: [message: string, attachments: Attachment[]]
  stop: []
}>()

const text = ref('')
const attachments = ref<Attachment[]>([])
const textareaRef = ref<HTMLTextAreaElement | null>(null)
const fileInputRef = ref<HTMLInputElement | null>(null)

const canSend = computed(() => {
  return !props.disabled && !props.isStreaming && (text.value.trim().length > 0 || attachments.value.length > 0)
})

// 自动调整高度
function autoResize() {
  nextTick(() => {
    const el = textareaRef.value
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 200) + 'px'
  })
}

function handleInput() {
  autoResize()
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    sendMessage()
  }
}

function sendMessage() {
  if (!canSend.value) return
  const content = text.value.trim()
  const attaches = [...attachments.value]
  text.value = ''
  attachments.value = []
  nextTick(() => autoResize())
  emit('send', content, attaches)
}

function handleStop() {
  emit('stop')
}

// 文件上传
function triggerFileUpload() {
  fileInputRef.value?.click()
}

async function handleFileChange(e: Event) {
  const input = e.target as HTMLInputElement
  if (!input.files) return
  for (const file of Array.from(input.files)) {
    await processFile(file)
  }
  input.value = ''
}

async function processFile(file: File) {
  const id = `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  if (file.type.startsWith('image/')) {
    const data = await readAsBase64(file)
    attachments.value.push({
      id,
      type: 'image',
      name: file.name,
      data,
      mimeType: file.type,
      size: file.size,
    })
  } else {
    attachments.value.push({
      id,
      type: 'file',
      name: file.name,
      data: '',
      mimeType: file.type,
      size: file.size,
    })
  }
}

function readAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve((reader.result as string).split(',')[1])
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function removeAttachment(index: number) {
  attachments.value.splice(index, 1)
}

// 粘贴图片支持
async function handlePaste(e: ClipboardEvent) {
  const items = e.clipboardData?.items
  if (!items) return
  for (const item of Array.from(items)) {
    if (item.type.startsWith('image/')) {
      const file = item.getAsFile()
      if (file) {
        await processFile(file)
      }
    }
  }
}

// URL 自动识别（在 input 事件中处理）
function getImageUrl(attachment: Attachment): string | null {
  if (attachment.type === 'image' && attachment.data) {
    return `data:${attachment.mimeType ?? 'image/png'};base64,${attachment.data}`
  }
  return null
}
</script>

<template>
  <div class="message-input">
    <!-- 附件预览区 -->
    <div v-if="attachments.length > 0" class="message-input__attachments">
      <div
        v-for="(attachment, index) in attachments"
        :key="index"
        class="message-input__attachment"
      >
        <!-- 图片缩略图 -->
        <img
          v-if="attachment.type === 'image' && getImageUrl(attachment)"
          :src="getImageUrl(attachment)!"
          :alt="attachment.name"
          class="message-input__attachment-thumb"
        />
        <!-- 文件图标 -->
        <svg
          v-else
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
        >
          <path d="M13 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V9z"/>
          <polyline points="13 2 13 9 20 9"/>
        </svg>
        <span>{{ attachment.name }}</span>
        <button class="message-input__attachment-remove" @click="removeAttachment(index)">×</button>
      </div>
    </div>

    <div class="message-input__row">
      <!-- 输入框 -->
      <div class="message-input__textarea-wrap">
        <textarea
          ref="textareaRef"
          v-model="text"
          class="message-input__textarea"
          :placeholder="placeholder || '向 Claude 发送消息...（Enter 发送，Shift+Enter 换行）'"
          :disabled="disabled && !isStreaming"
          rows="1"
          @input="handleInput"
          @keydown="handleKeydown"
          @paste="handlePaste"
        />
      </div>

      <!-- 工具栏 -->
      <div class="message-input__toolbar">
        <!-- 文件上传按钮 -->
        <button
          class="message-input__tool-btn"
          :disabled="disabled && !isStreaming"
          title="上传文件"
          @click="triggerFileUpload"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48"/>
          </svg>
        </button>

        <!-- 隐藏文件 input -->
        <input
          ref="fileInputRef"
          type="file"
          style="display: none"
          multiple
          accept="image/*,.pdf,.txt,.md,.json,.csv,.ts,.js,.vue,.py,.go,.rs,.java"
          @change="handleFileChange"
        />

        <!-- 停止按钮（streaming 时显示） -->
        <button
          v-if="isStreaming"
          class="message-input__stop-btn"
          title="停止生成"
          @click="handleStop"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <rect x="6" y="6" width="12" height="12" rx="2"/>
          </svg>
        </button>

        <!-- 发送按钮 -->
        <button
          v-else
          class="message-input__send-btn"
          :disabled="!canSend"
          title="发送消息（Enter）"
          @click="sendMessage"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <line x1="22" y1="2" x2="11" y2="13"/>
            <polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>
