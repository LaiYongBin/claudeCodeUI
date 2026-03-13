<script setup lang="ts">
import { ref } from 'vue'
import { useCommandStore, BUILTIN_COMMANDS } from '../../stores/command'
import type { CustomCommand, StrategyTemplate } from '../../types'

const emit = defineEmits<{
  execute: [command: string]
}>()

const commandStore = useCommandStore()

type TabName = 'builtin' | 'custom' | 'strategy'
const activeTab = ref<TabName>('builtin')
const isCollapsed = ref(false)

// 自定义命令表单
const showCommandForm = ref(false)
const editingCommand = ref<CustomCommand | null>(null)
const commandFormName = ref('')
const commandFormContent = ref('')
const commandFormDesc = ref('')

// 策略表单
const showStrategyForm = ref(false)
const editingStrategy = ref<StrategyTemplate | null>(null)
const strategyFormName = ref('')
const strategyFormDesc = ref('')
const strategyFormTemplate = ref('')

// 自定义命令操作
function openAddCommand(): void {
  editingCommand.value = null
  commandFormName.value = ''
  commandFormContent.value = ''
  commandFormDesc.value = ''
  showCommandForm.value = true
}

function openEditCommand(cmd: CustomCommand): void {
  editingCommand.value = cmd
  commandFormName.value = cmd.name
  commandFormContent.value = cmd.content
  commandFormDesc.value = cmd.description ?? ''
  showCommandForm.value = true
}

function saveCommand(): void {
  if (!commandFormName.value.trim() || !commandFormContent.value.trim()) return
  if (editingCommand.value) {
    commandStore.updateCustomCommand(editingCommand.value.id, {
      name: commandFormName.value.trim(),
      content: commandFormContent.value.trim(),
      description: commandFormDesc.value.trim(),
    })
  } else {
    commandStore.addCustomCommand({
      name: commandFormName.value.trim(),
      content: commandFormContent.value.trim(),
      description: commandFormDesc.value.trim(),
    })
  }
  showCommandForm.value = false
}

function deleteCommand(id: string): void {
  if (window.confirm('确认删除该自定义命令？')) {
    commandStore.removeCustomCommand(id)
  }
}

// 策略操作
function openAddStrategy(): void {
  editingStrategy.value = null
  strategyFormName.value = ''
  strategyFormDesc.value = ''
  strategyFormTemplate.value = ''
  showStrategyForm.value = true
}

function openEditStrategy(strategy: StrategyTemplate): void {
  editingStrategy.value = strategy
  strategyFormName.value = strategy.name
  strategyFormDesc.value = strategy.description
  strategyFormTemplate.value = strategy.template
  showStrategyForm.value = true
}

function saveStrategy(): void {
  if (!strategyFormName.value.trim() || !strategyFormTemplate.value.trim()) return
  if (editingStrategy.value) {
    commandStore.updateStrategy(editingStrategy.value.id, {
      name: strategyFormName.value.trim(),
      description: strategyFormDesc.value.trim(),
      template: strategyFormTemplate.value.trim(),
    })
  } else {
    commandStore.addStrategy({
      name: strategyFormName.value.trim(),
      description: strategyFormDesc.value.trim(),
      template: strategyFormTemplate.value.trim(),
    })
  }
  showStrategyForm.value = false
}

function deleteStrategy(id: string): void {
  if (window.confirm('确认删除该策略？')) {
    commandStore.removeStrategy(id)
  }
}

function useStrategy(strategy: StrategyTemplate): void {
  emit('execute', strategy.template)
}
</script>

<template>
  <div class="command-palette" :class="{ 'command-palette--collapsed': isCollapsed }">
    <!-- 标题栏 -->
    <div class="command-palette__header" @click="isCollapsed = !isCollapsed">
      <span class="command-palette__title">命令面板</span>
      <span class="command-palette__toggle">{{ isCollapsed ? '▲' : '▼' }}</span>
    </div>

    <!-- 内容区域 -->
    <div class="command-palette__body" v-show="!isCollapsed">
      <!-- 标签栏 -->
      <div class="command-palette__tabs">
        <button
          v-for="tab in ([
            { key: 'builtin', label: '内置命令' },
            { key: 'custom', label: '自定义' },
            { key: 'strategy', label: '策略' },
          ] as const)"
          :key="tab.key"
          class="tab-btn"
          :class="{ 'tab-btn--active': activeTab === tab.key }"
          @click="activeTab = tab.key"
        >
          {{ tab.label }}
        </button>
      </div>

      <!-- 内置命令 -->
      <div class="command-list" v-if="activeTab === 'builtin'">
        <div
          class="command-item"
          v-for="cmd in BUILTIN_COMMANDS"
          :key="cmd.name"
          @click="$emit('execute', cmd.name)"
        >
          <span class="command-item__name">{{ cmd.name }}</span>
          <span class="command-item__desc">{{ cmd.description }}</span>
        </div>
      </div>

      <!-- 自定义命令 -->
      <div v-if="activeTab === 'custom'">
        <div class="command-palette__action-bar">
          <button class="btn btn--add" @click="openAddCommand">+ 添加</button>
        </div>
        <div class="command-list" v-if="commandStore.customCommands.length > 0">
          <div
            class="command-item"
            v-for="cmd in commandStore.customCommands"
            :key="cmd.id"
          >
            <div class="command-item__info">
              <span class="command-item__name">{{ cmd.name }}</span>
              <span class="command-item__desc" v-if="cmd.description">{{ cmd.description }}</span>
            </div>
            <div class="command-item__btns">
              <button class="btn btn--icon" title="发送" @click="$emit('execute', cmd.content)">&#9658;</button>
              <button class="btn btn--icon" title="编辑" @click="openEditCommand(cmd)">&#9998;</button>
              <button class="btn btn--icon btn--danger" title="删除" @click="deleteCommand(cmd.id)">&#10006;</button>
            </div>
          </div>
        </div>
        <p class="empty-tip" v-else>暂无自定义命令</p>

        <!-- 自定义命令表单 -->
        <div class="inline-form" v-if="showCommandForm">
          <input class="form-input" v-model="commandFormName" placeholder="命令名称（必填）" />
          <input class="form-input" v-model="commandFormContent" placeholder="命令内容（必填）" />
          <input class="form-input" v-model="commandFormDesc" placeholder="描述（可选）" />
          <div class="inline-form__btns">
            <button class="btn btn--secondary" @click="showCommandForm = false">取消</button>
            <button class="btn btn--primary" @click="saveCommand">保存</button>
          </div>
        </div>
      </div>

      <!-- 策略 -->
      <div v-if="activeTab === 'strategy'">
        <div class="command-palette__action-bar">
          <button class="btn btn--add" @click="openAddStrategy">+ 添加</button>
        </div>
        <div class="command-list" v-if="commandStore.strategies.length > 0">
          <div
            class="command-item"
            v-for="strategy in commandStore.strategies"
            :key="strategy.id"
          >
            <div class="command-item__info">
              <span class="command-item__name">{{ strategy.name }}</span>
              <span class="command-item__desc" v-if="strategy.description">{{ strategy.description }}</span>
            </div>
            <div class="command-item__btns">
              <button class="btn btn--icon" title="使用" @click="useStrategy(strategy)">&#9658;</button>
              <button class="btn btn--icon" title="编辑" @click="openEditStrategy(strategy)">&#9998;</button>
              <button class="btn btn--icon btn--danger" title="删除" @click="deleteStrategy(strategy.id)">&#10006;</button>
            </div>
          </div>
        </div>
        <p class="empty-tip" v-else>暂无策略</p>

        <!-- 策略表单 -->
        <div class="inline-form" v-if="showStrategyForm">
          <input class="form-input" v-model="strategyFormName" placeholder="策略名称（必填）" />
          <input class="form-input" v-model="strategyFormDesc" placeholder="描述（可选）" />
          <textarea class="form-textarea" v-model="strategyFormTemplate" placeholder="策略模板内容（必填）" rows="4"></textarea>
          <div class="inline-form__btns">
            <button class="btn btn--secondary" @click="showStrategyForm = false">取消</button>
            <button class="btn btn--primary" @click="saveStrategy">保存</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.command-palette {
  border-top: 1px solid var(--color-border, #333);
  background: var(--color-surface, #1e1e1e);
}

.command-palette__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  cursor: pointer;
  user-select: none;
}

.command-palette__title {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text-secondary, #aaa);
}

.command-palette__toggle {
  font-size: 10px;
  color: var(--color-text-secondary, #aaa);
}

.command-palette__body {
  border-top: 1px solid var(--color-border, #333);
}

.command-palette__tabs {
  display: flex;
  border-bottom: 1px solid var(--color-border, #333);
}

.tab-btn {
  flex: 1;
  padding: 8px 4px;
  background: transparent;
  border: none;
  color: var(--color-text-secondary, #888);
  font-size: 12px;
  cursor: pointer;
  transition: color 0.2s;
  border-bottom: 2px solid transparent;
}

.tab-btn--active {
  color: var(--color-primary, #007bff);
  border-bottom-color: var(--color-primary, #007bff);
}

.command-list {
  display: flex;
  flex-direction: column;
  max-height: 240px;
  overflow-y: auto;
}

.command-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 14px;
  cursor: pointer;
  transition: background 0.1s;
}

.command-item:hover {
  background: var(--color-bg-alt, #2a2a2a);
}

.command-item__info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.command-item__name {
  font-size: 13px;
  font-weight: 500;
  font-family: monospace;
  color: var(--color-primary, #60b8ff);
}

.command-item__desc {
  font-size: 11px;
  color: var(--color-text-secondary, #888);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.command-item__btns {
  display: flex;
  gap: 4px;
  flex-shrink: 0;
}

.command-palette__action-bar {
  padding: 6px 14px;
  border-bottom: 1px solid var(--color-border, #2a2a2a);
}

.empty-tip {
  padding: 16px 14px;
  font-size: 12px;
  color: var(--color-text-secondary, #666);
  margin: 0;
}

/* Inline form */
.inline-form {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px;
  border-top: 1px solid var(--color-border, #333);
  background: var(--color-bg, #111);
}

.inline-form__btns {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
}

.form-input {
  padding: 6px 10px;
  background: var(--color-surface, #1e1e1e);
  border: 1px solid var(--color-border, #444);
  border-radius: 4px;
  color: var(--color-text, #eee);
  font-size: 13px;
  outline: none;
  width: 100%;
  box-sizing: border-box;
}

.form-input:focus {
  border-color: var(--color-primary, #007bff);
}

.form-textarea {
  padding: 6px 10px;
  background: var(--color-surface, #1e1e1e);
  border: 1px solid var(--color-border, #444);
  border-radius: 4px;
  color: var(--color-text, #eee);
  font-size: 13px;
  outline: none;
  width: 100%;
  box-sizing: border-box;
  resize: vertical;
  font-family: monospace;
}

.form-textarea:focus {
  border-color: var(--color-primary, #007bff);
}

/* Buttons */
.btn {
  padding: 5px 10px;
  border-radius: 4px;
  border: none;
  cursor: pointer;
  font-size: 12px;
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

.btn--secondary {
  background: transparent;
  color: var(--color-text-secondary, #aaa);
  border: 1px solid var(--color-border, #444);
}

.btn--add {
  background: transparent;
  color: var(--color-primary, #007bff);
  padding: 3px 8px;
  font-size: 12px;
  border: 1px solid var(--color-primary, #007bff);
  border-radius: 4px;
}

.btn--icon {
  background: transparent;
  color: var(--color-text-secondary, #888);
  padding: 2px 6px;
  font-size: 13px;
}

.btn--danger {
  color: var(--color-danger, #ef4444);
}
</style>
