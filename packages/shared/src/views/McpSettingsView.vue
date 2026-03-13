<script setup lang="ts">
import { ref } from 'vue'
import { useMcpStore } from '../stores/mcp'
import type { McpServer } from '../stores/mcp'
import McpServerItem from '../components/mcp/McpServerItem.vue'
import McpServerForm from '../components/mcp/McpServerForm.vue'

const mcpStore = useMcpStore()

const showAddDialog = ref(false)
const editingServer = ref<McpServer | null>(null)

function openEditDialog(server: McpServer): void {
  editingServer.value = { ...server }
  showAddDialog.value = false
}

function closeDialog(): void {
  showAddDialog.value = false
  editingServer.value = null
}

function handleSave(data: Omit<McpServer, 'id' | 'status'>): void {
  if (editingServer.value) {
    mcpStore.updateServer(editingServer.value.id, data)
  } else {
    mcpStore.addServer(data)
  }
  closeDialog()
}

function confirmDelete(id: string): void {
  if (window.confirm('确认删除该 MCP 服务器？')) {
    mcpStore.removeServer(id)
  }
}
</script>

<template>
  <div class="settings-page">
    <div class="settings-page__header">
      <h2>MCP 服务器</h2>
      <button class="btn btn--primary" @click="showAddDialog = true">+ 添加服务器</button>
    </div>

    <!-- 服务器列表 -->
    <div class="mcp-list" v-if="mcpStore.servers.length > 0">
      <McpServerItem
        v-for="server in mcpStore.servers"
        :key="server.id"
        :server="server"
        @toggle="mcpStore.toggleServer(server.id)"
        @edit="openEditDialog(server)"
        @delete="confirmDelete(server.id)"
      />
    </div>
    <div class="empty-state" v-else>
      <p>暂无 MCP 服务器，点击右上角添加</p>
    </div>

    <!-- 添加/编辑对话框 -->
    <McpServerForm
      v-if="showAddDialog || editingServer"
      :server="editingServer"
      @save="handleSave"
      @cancel="closeDialog"
    />
  </div>
</template>

<style scoped>
.settings-page {
  padding: 24px;
  max-width: 800px;
  margin: 0 auto;
}

.settings-page__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.settings-page__header h2 {
  font-size: 20px;
  font-weight: 600;
  margin: 0;
}

.mcp-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.empty-state {
  text-align: center;
  padding: 48px 24px;
  color: var(--color-text-secondary, #888);
  border: 1px dashed var(--color-border, #ccc);
  border-radius: 8px;
}

.btn {
  padding: 8px 16px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: opacity 0.2s;
}

.btn:hover {
  opacity: 0.85;
}

.btn--primary {
  background: var(--color-primary, #007bff);
  color: #fff;
}
</style>
