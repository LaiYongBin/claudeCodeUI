<script setup lang="ts">
import { ref, watch } from 'vue'
import type { McpServer } from '../../stores/mcp'

const props = defineProps<{
  server?: McpServer | null
}>()

const emit = defineEmits<{
  save: [data: Omit<McpServer, 'id' | 'status'>]
  cancel: []
}>()

// 表单字段
const name = ref('')
const command = ref('')
const argsInput = ref('')
const description = ref('')

// 环境变量列表
interface EnvEntry {
  key: string
  value: string
}
const envEntries = ref<EnvEntry[]>([])

// 错误信息
const errors = ref<Record<string, string>>({})

// 初始化（编辑模式）
watch(
  () => props.server,
  (server) => {
    if (server) {
      name.value = server.name
      command.value = server.command
      argsInput.value = server.args.join(', ')
      description.value = server.description
      envEntries.value = Object.entries(server.env ?? {}).map(([key, value]) => ({ key, value }))
    } else {
      resetForm()
    }
  },
  { immediate: true },
)

function resetForm(): void {
  name.value = ''
  command.value = ''
  argsInput.value = ''
  description.value = ''
  envEntries.value = []
  errors.value = {}
}

function addEnvEntry(): void {
  envEntries.value.push({ key: '', value: '' })
}

function removeEnvEntry(idx: number): void {
  envEntries.value.splice(idx, 1)
}

function validate(): boolean {
  errors.value = {}
  if (!name.value.trim()) {
    errors.value.name = '名称不能为空'
  }
  if (!command.value.trim()) {
    errors.value.command = '命令不能为空'
  }
  return Object.keys(errors.value).length === 0
}

function handleSave(): void {
  if (!validate()) return

  // 参数：逗号分隔转数组，过滤空字符串
  const args = argsInput.value
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)

  // 环境变量：key-value 转 Record
  const env: Record<string, string> = {}
  for (const entry of envEntries.value) {
    if (entry.key.trim()) {
      env[entry.key.trim()] = entry.value
    }
  }

  emit('save', {
    name: name.value.trim(),
    command: command.value.trim(),
    args,
    env,
    description: description.value.trim(),
    enabled: props.server?.enabled ?? true,
  })
}
</script>

<template>
  <div class="dialog-overlay" @click.self="$emit('cancel')">
    <div class="dialog">
      <div class="dialog__header">
        <h3>{{ server ? '编辑 MCP 服务器' : '添加 MCP 服务器' }}</h3>
        <button class="btn btn--icon" @click="$emit('cancel')">&#10005;</button>
      </div>
      <div class="dialog__body">
        <!-- 名称 -->
        <div class="form-field">
          <label class="form-label">名称 <span class="required">*</span></label>
          <input
            class="form-input"
            :class="{ 'form-input--error': errors.name }"
            v-model="name"
            placeholder="例如：filesystem"
          />
          <span class="form-error" v-if="errors.name">{{ errors.name }}</span>
        </div>

        <!-- 命令 -->
        <div class="form-field">
          <label class="form-label">命令 <span class="required">*</span></label>
          <input
            class="form-input"
            :class="{ 'form-input--error': errors.command }"
            v-model="command"
            placeholder="例如：npx"
          />
          <span class="form-error" v-if="errors.command">{{ errors.command }}</span>
        </div>

        <!-- 参数 -->
        <div class="form-field">
          <label class="form-label">参数（逗号分隔）</label>
          <input
            class="form-input"
            v-model="argsInput"
            placeholder="例如：-y, @modelcontextprotocol/server-filesystem, /path"
          />
        </div>

        <!-- 描述 -->
        <div class="form-field">
          <label class="form-label">描述</label>
          <input class="form-input" v-model="description" placeholder="可选描述" />
        </div>

        <!-- 环境变量 -->
        <div class="form-field">
          <div class="form-label-row">
            <label class="form-label">环境变量</label>
            <button class="btn btn--add" @click="addEnvEntry">+ 添加</button>
          </div>
          <div class="env-list">
            <div class="env-entry" v-for="(entry, idx) in envEntries" :key="idx">
              <input class="form-input env-key" v-model="entry.key" placeholder="KEY" />
              <span class="env-separator">=</span>
              <input class="form-input env-value" v-model="entry.value" placeholder="VALUE" />
              <button class="btn btn--icon btn--danger" @click="removeEnvEntry(idx)">&#10006;</button>
            </div>
            <p class="env-empty" v-if="envEntries.length === 0">暂无环境变量</p>
          </div>
        </div>
      </div>
      <div class="dialog__footer">
        <button class="btn btn--secondary" @click="$emit('cancel')">取消</button>
        <button class="btn btn--primary" @click="handleSave">保存</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dialog-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.dialog {
  background: var(--color-surface, #1e1e1e);
  border: 1px solid var(--color-border, #333);
  border-radius: 12px;
  width: 520px;
  max-width: 90vw;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
}

.dialog__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid var(--color-border, #333);
  flex-shrink: 0;
}

.dialog__header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.dialog__body {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
}

.dialog__footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 16px 20px;
  border-top: 1px solid var(--color-border, #333);
  flex-shrink: 0;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text-secondary, #aaa);
}

.form-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.required {
  color: var(--color-danger, #ef4444);
}

.form-input {
  padding: 8px 12px;
  background: var(--color-bg, #111);
  border: 1px solid var(--color-border, #444);
  border-radius: 6px;
  color: var(--color-text, #eee);
  font-size: 14px;
  outline: none;
}

.form-input:focus {
  border-color: var(--color-primary, #007bff);
}

.form-input--error {
  border-color: var(--color-danger, #ef4444);
}

.form-error {
  font-size: 12px;
  color: var(--color-danger, #ef4444);
}

/* Env entries */
.env-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.env-entry {
  display: flex;
  align-items: center;
  gap: 8px;
}

.env-key {
  flex: 1;
}

.env-separator {
  font-weight: bold;
  color: var(--color-text-secondary, #888);
}

.env-value {
  flex: 2;
}

.env-empty {
  font-size: 13px;
  color: var(--color-text-secondary, #666);
  margin: 0;
}

/* Buttons */
.btn {
  padding: 7px 14px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  font-size: 13px;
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
  background: var(--color-bg-alt, #2a2a2a);
  color: var(--color-text, #eee);
  border: 1px solid var(--color-border, #444);
}

.btn--add {
  background: transparent;
  color: var(--color-primary, #007bff);
  padding: 2px 8px;
  font-size: 12px;
  border: 1px solid var(--color-primary, #007bff);
}

.btn--icon {
  background: transparent;
  color: var(--color-text-secondary, #888);
  padding: 4px 8px;
  font-size: 14px;
}

.btn--danger {
  color: var(--color-danger, #ef4444);
}
</style>
