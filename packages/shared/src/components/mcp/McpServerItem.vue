<script setup lang="ts">
import type { McpServer } from '../../stores/mcp'

defineProps<{
  server: McpServer
}>()

defineEmits<{
  toggle: []
  edit: []
  delete: []
}>()

function statusColor(status: McpServer['status']): string {
  const map: Record<McpServer['status'], string> = {
    online: '#22c55e',
    offline: '#ef4444',
    connecting: '#eab308',
    error: '#f97316',
  }
  return map[status] ?? '#888'
}

function statusLabel(status: McpServer['status']): string {
  const map: Record<McpServer['status'], string> = {
    online: '在线',
    offline: '离线',
    connecting: '连接中',
    error: '错误',
  }
  return map[status] ?? status
}
</script>

<template>
  <div class="mcp-item">
    <div class="mcp-item__status">
      <span
        class="status-dot"
        :style="{ background: statusColor(server.status) }"
        :title="statusLabel(server.status)"
      ></span>
    </div>
    <div class="mcp-item__info">
      <div class="mcp-item__name">{{ server.name }}</div>
      <div class="mcp-item__command">{{ server.command }}</div>
      <div class="mcp-item__desc" v-if="server.description">{{ server.description }}</div>
    </div>
    <div class="mcp-item__actions">
      <!-- 启用/禁用开关 -->
      <label class="toggle-switch">
        <input
          type="checkbox"
          :checked="server.enabled"
          @change="$emit('toggle')"
        />
        <span class="toggle-switch__track"></span>
      </label>
      <!-- 编辑按钮 -->
      <button class="btn btn--icon" title="编辑" @click="$emit('edit')">&#9998;</button>
      <!-- 删除按钮 -->
      <button class="btn btn--icon btn--danger" title="删除" @click="$emit('delete')">&#10006;</button>
    </div>
  </div>
</template>

<style scoped>
.mcp-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: var(--color-surface, #1e1e1e);
  border: 1px solid var(--color-border, #333);
  border-radius: 8px;
}

.mcp-item__status {
  flex-shrink: 0;
  display: flex;
  align-items: center;
}

.status-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
}

.mcp-item__info {
  flex: 1;
  min-width: 0;
}

.mcp-item__name {
  font-weight: 600;
  font-size: 15px;
  margin-bottom: 2px;
}

.mcp-item__command {
  font-size: 12px;
  color: var(--color-text-secondary, #888);
  font-family: monospace;
  margin-bottom: 2px;
}

.mcp-item__desc {
  font-size: 13px;
  color: var(--color-text-secondary, #aaa);
}

.mcp-item__actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

/* Toggle switch */
.toggle-switch {
  position: relative;
  display: inline-block;
  width: 36px;
  height: 20px;
}

.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-switch__track {
  position: absolute;
  inset: 0;
  background: var(--color-border, #555);
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.2s;
}

.toggle-switch input:checked + .toggle-switch__track {
  background: var(--color-primary, #007bff);
}

.toggle-switch__track::before {
  content: '';
  position: absolute;
  width: 14px;
  height: 14px;
  left: 3px;
  top: 3px;
  background: #fff;
  border-radius: 50%;
  transition: transform 0.2s;
}

.toggle-switch input:checked + .toggle-switch__track::before {
  transform: translateX(16px);
}

/* Buttons */
.btn {
  padding: 5px 10px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  font-size: 14px;
  transition: opacity 0.2s;
  background: transparent;
  color: var(--color-text-secondary, #888);
}

.btn:hover {
  opacity: 0.75;
}

.btn--danger {
  color: var(--color-danger, #ef4444);
}
</style>
