<template>
  <div class="claude-md-editor">
    <div class="page-header">
      <h2>CLAUDE.md 配置</h2>
      <div class="header-actions">
        <button class="btn btn--icon btn--sm" title="显示/隐藏历史" @click="showHistory = !showHistory">
          历史
        </button>
        <button class="btn btn--secondary" @click="showAIEditDialog = true">
          让 Claude 编辑
        </button>
        <button class="btn btn--primary" :disabled="!isDirty" @click="saveFile">
          保存
        </button>
        <button class="btn btn--icon" :title="showPreview ? '切换到编辑' : '切换到预览'" @click="togglePreview">
          {{ showPreview ? '代码' : '预览' }}
        </button>
      </div>
    </div>

    <div class="editor-container" :class="{ 'editor-container--split': showPreview }">
      <!-- 编辑器区域（Monaco 或 textarea 占位） -->
      <div class="editor-pane" ref="editorContainer" />

      <!-- Markdown 预览（右侧，split 模式） -->
      <div
        v-if="showPreview"
        class="preview-pane markdown-body"
        v-html="renderedContent"
      />
    </div>

    <!-- 历史记录面板 -->
    <div v-if="showHistory" class="history-panel">
      <h3>修改历史</h3>
      <div v-if="snapshots.length === 0" style="font-size: 12px; color: var(--color-text-muted);">
        暂无历史记录
      </div>
      <div
        v-for="snap in snapshots"
        :key="snap.timestamp"
        class="history-item"
      >
        <span>{{ formatTimestamp(snap.timestamp) }}</span>
        <button @click="restoreSnapshot(snap)">恢复</button>
      </div>
    </div>

    <!-- AI 编辑对话框 -->
    <div v-if="showAIEditDialog" class="dialog-overlay" @click.self="showAIEditDialog = false">
      <div class="dialog">
        <h3>让 Claude Code 编辑 CLAUDE.md</h3>
        <textarea
          v-model="aiEditInstruction"
          placeholder="描述你想要的更改，例如：添加 Java 代码规范"
        />
        <div class="dialog-actions">
          <button class="btn btn--secondary" @click="showAIEditDialog = false">取消</button>
          <button class="btn btn--primary" @click="requestAIEdit">发送给 Claude</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { getPlatform } from '../platform'
import { renderMarkdown } from '../utils/markdown'
import { formatTimestamp } from '../utils/index'

interface Snapshot {
  timestamp: number
  content: string
}

const platform = getPlatform()

const content = ref('')
const savedContent = ref('')
const showPreview = ref(false)
const showHistory = ref(false)
const showAIEditDialog = ref(false)
const aiEditInstruction = ref('')
const snapshots = ref<Snapshot[]>([])
const editorContainer = ref<HTMLElement | null>(null)

const isDirty = computed(() => content.value !== savedContent.value)
const renderedContent = computed(() => renderMarkdown(content.value))

const claudeMdPath = computed(async () => {
  try {
    const homeDir = await platform.fs.getHomeDir()
    return `${homeDir}/.claude/CLAUDE.md`
  } catch {
    return '~/.claude/CLAUDE.md'
  }
})

onMounted(async () => {
  await loadFile()
  initEditor()
})

async function loadFile() {
  try {
    const path = await claudeMdPath.value
    const text = await platform.fs.readFile(path)
    content.value = text
    savedContent.value = text
  } catch {
    content.value = '# Claude Code Configuration\n\n<!-- Add your global configuration here -->\n'
    savedContent.value = content.value
  }
}

async function saveFile() {
  takeSnapshot()
  try {
    const path = await claudeMdPath.value
    await platform.fs.writeFile(path, content.value)
    savedContent.value = content.value
  } catch (err) {
    console.error('saveFile failed:', err)
  }
}

function takeSnapshot() {
  snapshots.value.unshift({ timestamp: Date.now(), content: content.value })
  if (snapshots.value.length > 20) {
    snapshots.value = snapshots.value.slice(0, 20)
  }
}

function restoreSnapshot(snap: Snapshot) {
  content.value = snap.content
  syncEditorContent(snap.content)
}

function togglePreview() {
  showPreview.value = !showPreview.value
}

let textareaEl: HTMLTextAreaElement | null = null

function initEditor() {
  // Monaco 需要在 browser 环境中动态加载
  // 当前使用 textarea 占位，后续可替换为 monaco-editor
  if (!editorContainer.value) return

  const textarea = document.createElement('textarea')
  textarea.style.cssText = [
    'width: 100%',
    'height: 100%',
    'resize: none',
    'background: var(--color-code-bg, #1a1a2e)',
    'color: var(--color-text-primary, #f4f4f5)',
    'border: none',
    'padding: 16px',
    'font-family: var(--font-family-mono, monospace)',
    'font-size: 14px',
    'outline: none',
    'line-height: 1.6',
    'tab-size: 2',
  ].join('; ')

  textarea.value = content.value
  textarea.addEventListener('input', () => {
    content.value = textarea.value
  })

  // Ctrl+S 快捷键
  textarea.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault()
      saveFile()
    }
    // Tab 键插入空格
    if (e.key === 'Tab') {
      e.preventDefault()
      const start = textarea.selectionStart
      const end = textarea.selectionEnd
      const value = textarea.value
      textarea.value = value.substring(0, start) + '  ' + value.substring(end)
      textarea.selectionStart = textarea.selectionEnd = start + 2
      content.value = textarea.value
    }
  })

  textareaEl = textarea
  editorContainer.value.appendChild(textarea)
}

function syncEditorContent(val: string) {
  if (textareaEl && textareaEl.value !== val) {
    textareaEl.value = val
  }
}

// 外部修改 content 时同步到 textarea
watch(content, (val) => {
  syncEditorContent(val)
})

async function requestAIEdit() {
  // 通过 Claude Code 发送指令让其编辑 CLAUDE.md
  const path = await claudeMdPath.value
  const instruction = `请编辑 CLAUDE.md 文件（路径：${path}）：${aiEditInstruction.value}`
  // TODO: 调用 sessionStore.sendMessage(instruction)
  console.log('AI Edit instruction:', instruction)
  showAIEditDialog.value = false
  aiEditInstruction.value = ''
  // 编辑后刷新文件
  await loadFile()
}
</script>
