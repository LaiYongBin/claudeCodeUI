<template>
  <div
    class="session-item"
    :class="{ 'session-item--active': isActive }"
    data-testid="session-item"
    @click="emit('click')"
    @contextmenu.prevent="showContextMenu"
  >
    <!-- 标题（双击可编辑） -->
    <div class="session-item__title-wrap">
      <input
        v-if="isEditing"
        ref="editInputRef"
        v-model="editTitle"
        class="session-item__title-input"
        @blur="commitEdit"
        @keydown.enter="commitEdit"
        @keydown.esc="cancelEdit"
        @click.stop
      />
      <span
        v-else
        class="session-item__title"
        @dblclick.stop="startEdit"
      >
        {{ session.title }}
      </span>
    </div>

    <div class="session-item__meta">
      <span class="session-item__project">{{ session.projectName }}</span>
      <span class="session-item__time">{{ formatTimestamp(session.updatedAt) }}</span>
    </div>

    <!-- 右键上下文菜单 -->
    <div
      v-if="contextMenuVisible"
      ref="contextMenuRef"
      class="session-item__context-menu"
      :style="{ top: contextMenuY + 'px', left: contextMenuX + 'px' }"
      @click.stop
    >
      <button class="session-item__menu-item" @click="handleDelete">
        删除会话
      </button>
      <button class="session-item__menu-item" @click="handleClearMessages">
        清空消息
      </button>
    </div>

    <!-- 确认对话框 -->
    <div v-if="confirmDialog.visible" class="session-item__dialog-overlay" @click.stop>
      <div class="session-item__dialog">
        <p class="session-item__dialog-text">{{ confirmDialog.message }}</p>
        <div class="session-item__dialog-actions">
          <button class="session-item__dialog-btn session-item__dialog-btn--cancel" @click="cancelConfirm">
            取消
          </button>
          <button class="session-item__dialog-btn session-item__dialog-btn--confirm" @click="doConfirm">
            确认
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, onMounted, onUnmounted } from 'vue'
import type { Session } from '../../types'
import { formatTimestamp } from '../../utils'
import { useSessionStore } from '../../stores/session'

const props = defineProps<{
  session: Session
  isActive: boolean
}>()

const emit = defineEmits<{
  click: []
  delete: [sessionId: string]
  'clear-messages': [sessionId: string]
}>()

const sessionStore = useSessionStore()

// 编辑标题
const isEditing = ref(false)
const editTitle = ref('')
const editInputRef = ref<HTMLInputElement | null>(null)

function startEdit(): void {
  editTitle.value = props.session.title
  isEditing.value = true
  nextTick(() => {
    editInputRef.value?.focus()
    editInputRef.value?.select()
  })
}

function commitEdit(): void {
  const trimmed = editTitle.value.trim()
  if (trimmed && trimmed !== props.session.title) {
    sessionStore.updateSessionTitle(props.session.id, trimmed)
  }
  isEditing.value = false
}

function cancelEdit(): void {
  isEditing.value = false
}

// 右键菜单
const contextMenuVisible = ref(false)
const contextMenuX = ref(0)
const contextMenuY = ref(0)
const contextMenuRef = ref<HTMLDivElement | null>(null)

function showContextMenu(e: MouseEvent): void {
  contextMenuVisible.value = true
  contextMenuX.value = e.offsetX
  contextMenuY.value = e.offsetY
}

function hideContextMenu(): void {
  contextMenuVisible.value = false
}

// 确认对话框
const confirmDialog = ref<{ visible: boolean; message: string; action: (() => void) | null }>({
  visible: false,
  message: '',
  action: null,
})

function showConfirm(message: string, action: () => void): void {
  confirmDialog.value = { visible: true, message, action }
}

function doConfirm(): void {
  confirmDialog.value.action?.()
  confirmDialog.value = { visible: false, message: '', action: null }
}

function cancelConfirm(): void {
  confirmDialog.value = { visible: false, message: '', action: null }
}

function handleDelete(): void {
  hideContextMenu()
  showConfirm('确认删除此会话？此操作不可撤销。', () => {
    emit('delete', props.session.id)
  })
}

function handleClearMessages(): void {
  hideContextMenu()
  showConfirm('确认清空此会话的所有消息？', () => {
    emit('clear-messages', props.session.id)
  })
}

function onDocumentClick(e: MouseEvent): void {
  if (contextMenuRef.value && !contextMenuRef.value.contains(e.target as Node)) {
    hideContextMenu()
  }
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
})

onUnmounted(() => {
  document.removeEventListener('click', onDocumentClick)
})
</script>

<style scoped>
.session-item {
  position: relative;
  padding: 10px 12px;
  cursor: pointer;
  border-radius: 6px;
  margin: 2px 6px;
  transition: background 0.15s;
}

.session-item:hover {
  background: var(--color-item-hover, rgba(255, 255, 255, 0.05));
}

.session-item--active {
  background: var(--color-item-active, rgba(204, 120, 92, 0.15));
}

.session-item--active .session-item__title {
  color: #cc785c;
}

.session-item__title-wrap {
  margin-bottom: 4px;
}

.session-item__title {
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text-primary, #e2e8f0);
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.session-item__title-input {
  width: 100%;
  font-size: 13px;
  font-weight: 500;
  padding: 2px 4px;
  background: var(--color-input-bg, #0d1117);
  border: 1px solid #cc785c;
  border-radius: 4px;
  color: var(--color-text-primary, #e2e8f0);
  outline: none;
  box-sizing: border-box;
}

.session-item__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.session-item__project {
  font-size: 11px;
  color: var(--color-text-muted, #64748b);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
}

.session-item__time {
  font-size: 11px;
  color: var(--color-text-muted, #64748b);
  flex-shrink: 0;
}

.session-item__context-menu {
  position: absolute;
  z-index: 100;
  background: var(--color-surface, #1e2030);
  border: 1px solid var(--color-border, #30363d);
  border-radius: 6px;
  padding: 4px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
  min-width: 120px;
}

.session-item__menu-item {
  display: block;
  width: 100%;
  padding: 6px 12px;
  text-align: left;
  background: transparent;
  border: none;
  border-radius: 4px;
  color: var(--color-text-primary, #e2e8f0);
  font-size: 13px;
  cursor: pointer;
}

.session-item__menu-item:hover {
  background: var(--color-item-hover, rgba(255, 255, 255, 0.05));
}

.session-item__menu-item:last-child {
  color: #f87171;
}

.session-item__dialog-overlay {
  position: fixed;
  inset: 0;
  z-index: 200;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}

.session-item__dialog {
  background: var(--color-surface, #1e2030);
  border: 1px solid var(--color-border, #30363d);
  border-radius: 12px;
  padding: 24px;
  max-width: 320px;
  width: 90%;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}

.session-item__dialog-text {
  font-size: 14px;
  color: var(--color-text-primary, #e2e8f0);
  margin: 0 0 20px;
  line-height: 1.5;
}

.session-item__dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.session-item__dialog-btn {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  border: none;
  transition: opacity 0.2s;
}

.session-item__dialog-btn--cancel {
  background: transparent;
  color: var(--color-text-secondary, #94a3b8);
  border: 1px solid var(--color-border, #30363d);
}

.session-item__dialog-btn--cancel:hover {
  background: rgba(255, 255, 255, 0.05);
}

.session-item__dialog-btn--confirm {
  background: #ef4444;
  color: white;
}

.session-item__dialog-btn--confirm:hover {
  opacity: 0.85;
}
</style>
