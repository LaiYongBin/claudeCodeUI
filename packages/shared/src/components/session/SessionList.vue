<template>
  <div class="session-list">
    <!-- 搜索框 -->
    <div class="session-list__search">
      <input
        v-model="searchQuery"
        type="text"
        class="session-list__search-input"
        placeholder="搜索会话..."
        data-testid="session-search"
      />
    </div>

    <!-- 会话列表 -->
    <div class="session-list__items" data-testid="session-list-items">
      <template v-if="filteredSessions.length > 0">
        <SessionItem
          v-for="session in filteredSessions"
          :key="session.id"
          :session="session"
          :is-active="session.id === sessionStore.activeSessionId"
          @click="handleSelect(session.id)"
          @delete="handleDelete"
          @clear-messages="handleClearMessages"
        />
      </template>
      <div v-else class="session-list__empty">
        <span>{{ searchQuery ? '未找到匹配的会话' : '暂无会话' }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useSessionStore } from '../../stores/session'
import SessionItem from './SessionItem.vue'

const emit = defineEmits<{ select: [sessionId: string] }>()

const sessionStore = useSessionStore()
const searchQuery = ref('')

const filteredSessions = computed(() => {
  return sessionStore.searchSessions(searchQuery.value)
})

function handleSelect(sessionId: string): void {
  sessionStore.switchSession(sessionId)
  emit('select', sessionId)
}

function handleDelete(sessionId: string): void {
  sessionStore.deleteSession(sessionId)
}

function handleClearMessages(sessionId: string): void {
  sessionStore.clearMessages(sessionId)
}
</script>

<style scoped>
.session-list {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.session-list__search {
  padding: 8px 12px;
  border-bottom: 1px solid var(--color-border, #30363d);
  flex-shrink: 0;
}

.session-list__search-input {
  width: 100%;
  padding: 6px 10px;
  background: var(--color-bg);
  border: 1px solid var(--color-border, #30363d);
  border-radius: 6px;
  color: var(--color-text, #e2e8f0);
  font-size: 13px;
  outline: none;
  box-sizing: border-box;
}

.session-list__search-input:focus {
  border-color: var(--color-primary);
}

.session-list__search-input::placeholder {
  color: var(--color-text-muted, #64748b);
}

.session-list__items {
  flex: 1;
  overflow-y: auto;
  padding: 4px 0;
}

.session-list__empty {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 16px;
  color: var(--color-text-muted, #64748b);
  font-size: 13px;
}
</style>
