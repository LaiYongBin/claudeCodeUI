<script setup lang="ts">
import type { CommandConfirmRequest } from '../../types'

const props = defineProps<{
  request: CommandConfirmRequest | null
}>()

const emit = defineEmits<{
  confirm: [requestId: string, allow: boolean, addToWhitelist: boolean]
}>()

const riskLabels: Record<string, string> = {
  low: '低风险',
  medium: '中等风险',
  high: '高风险',
}

function deny() {
  if (!props.request) return
  emit('confirm', props.request.id, false, false)
}

function allowOnce() {
  if (!props.request) return
  emit('confirm', props.request.id, true, false)
}

function allowAndWhitelist() {
  if (!props.request) return
  emit('confirm', props.request.id, true, true)
}
</script>

<template>
  <Teleport to="body">
    <div v-if="request" class="command-confirm-overlay">
      <div class="command-confirm-dialog" role="dialog" aria-modal="true">
        <!-- 头部 -->
        <div class="command-confirm-dialog__header">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fbbf24"
            stroke-width="2"
          >
            <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/>
            <line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
          <span class="command-confirm-dialog__title">Claude 正在请求执行命令</span>
          <span
            class="risk-badge"
            :class="`risk-badge--${request.risk}`"
          >
            {{ riskLabels[request.risk] ?? request.risk }}
          </span>
        </div>

        <!-- 命令内容 -->
        <div class="command-confirm-dialog__command">{{ request.command }}</div>

        <!-- 附加信息 -->
        <div class="command-confirm-dialog__info">
          <strong>工作目录：</strong>{{ request.workDir }}
        </div>

        <!-- 操作按钮 -->
        <div class="command-confirm-dialog__actions">
          <button class="btn btn--danger" @click="deny">拒绝</button>
          <button class="btn btn--secondary" @click="allowOnce">仅允许一次</button>
          <button class="btn btn--primary" @click="allowAndWhitelist">允许并加入白名单</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
