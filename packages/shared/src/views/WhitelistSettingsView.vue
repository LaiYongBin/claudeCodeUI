<script setup lang="ts">
import { ref } from 'vue'
import { useWhitelistStore } from '../stores/whitelist'
import { formatTimestamp } from '../utils'

const whitelistStore = useWhitelistStore()

// 加载持久化数据
whitelistStore.loadFromStorage()

// 对话框状态
const showAddDialog = ref(false)
const newPattern = ref('')
const newDescription = ref('')
const addError = ref('')

function openAddDialog() {
  newPattern.value = ''
  newDescription.value = ''
  addError.value = ''
  showAddDialog.value = true
}

function closeAddDialog() {
  showAddDialog.value = false
}

function confirmAdd() {
  const pattern = newPattern.value.trim()
  if (!pattern) {
    addError.value = 'Pattern 不能为空'
    return
  }
  whitelistStore.addEntry(pattern, newDescription.value.trim() || undefined)
  closeAddDialog()
}

function removeEntry(id: string) {
  whitelistStore.removeEntry(id)
}
</script>

<template>
  <div class="whitelist-settings">
    <!-- 标题栏 -->
    <div class="whitelist-settings__header">
      <h2 class="whitelist-settings__title">命令白名单</h2>
      <button class="btn btn--primary" @click="openAddDialog">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          style="margin-right: 4px"
        >
          <line x1="12" y1="5" x2="12" y2="19"/>
          <line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        添加规则
      </button>
    </div>

    <p class="whitelist-settings__desc">
      已加入白名单的命令将在 Claude 执行时自动批准，无需手动确认。
    </p>

    <!-- 空状态 -->
    <div v-if="whitelistStore.entries.length === 0" class="message-list__empty">
      <svg
        class="message-list__empty-icon"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 48 48"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
      >
        <rect x="10" y="6" width="28" height="36" rx="3"/>
        <line x1="17" y1="16" x2="31" y2="16"/>
        <line x1="17" y1="22" x2="31" y2="22"/>
        <line x1="17" y1="28" x2="24" y2="28"/>
      </svg>
      <p class="message-list__empty-title">暂无白名单规则</p>
      <p class="message-list__empty-desc">添加命令规则后，Claude 执行相应命令时将自动批准</p>
    </div>

    <!-- 白名单表格 -->
    <table v-else class="whitelist-table">
      <thead>
        <tr>
          <th>Pattern（命令匹配规则）</th>
          <th>描述</th>
          <th>添加时间</th>
          <th style="width: 80px">操作</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="entry in whitelistStore.entries" :key="entry.id">
          <td>
            <span class="whitelist-table__pattern">{{ entry.pattern }}</span>
          </td>
          <td>{{ entry.description || '—' }}</td>
          <td>{{ formatTimestamp(entry.addedAt) }}</td>
          <td>
            <button
              class="btn btn--danger"
              style="font-size: 0.75rem; padding: 0.2em 0.5em"
              @click="removeEntry(entry.id)"
            >
              删除
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- 添加对话框 -->
    <div v-if="showAddDialog" class="dialog-overlay" @click.self="closeAddDialog">
      <div class="dialog">
        <h3 class="dialog__title">添加白名单规则</h3>
        <div class="form-field">
          <label for="wl-pattern">命令 Pattern <span style="color: var(--color-danger)">*</span></label>
          <input
            id="wl-pattern"
            v-model="newPattern"
            type="text"
            placeholder="例如：npm run、git status"
            @keydown.enter="confirmAdd"
          />
          <p v-if="addError" style="color: var(--color-danger); font-size: 0.8rem; margin-top: 0.25rem">
            {{ addError }}
          </p>
        </div>
        <div class="form-field">
          <label for="wl-desc">描述（可选）</label>
          <input
            id="wl-desc"
            v-model="newDescription"
            type="text"
            placeholder="描述此规则的用途"
          />
        </div>
        <div class="command-confirm-dialog__actions">
          <button class="btn btn--secondary" @click="closeAddDialog">取消</button>
          <button class="btn btn--primary" @click="confirmAdd">确认添加</button>
        </div>
      </div>
    </div>
  </div>
</template>
