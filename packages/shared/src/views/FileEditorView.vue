<template>
  <div class="file-editor">
    <!-- 文件树（左侧） -->
    <aside class="file-tree-panel">
      <FileTree
        :nodes="fileTreeStore.tree"
        @open="fileTreeStore.openFile($event)"
        @expand="handleExpand"
      />
    </aside>

    <!-- 编辑区（右侧） -->
    <div class="editor-area">
      <!-- 标签栏 -->
      <div class="tab-bar">
        <div
          v-for="tab in fileTreeStore.openTabs"
          :key="tab.path"
          class="tab"
          :class="{
            'tab--active': tab.path === fileTreeStore.activeTabPath,
            'tab--modified': tab.modified,
          }"
          :title="tab.path"
          @click="fileTreeStore.activeTabPath = tab.path"
        >
          <span>{{ tab.modified ? '● ' : '' }}{{ tab.name }}</span>
          <button title="关闭" @click.stop="handleCloseTab(tab.path)">×</button>
        </div>
      </div>

      <!-- 编辑器内容 -->
      <div v-if="activeTab" class="editor-pane" ref="editorContainer" />
      <div v-else class="editor-empty">
        <p>从左侧文件树选择文件打开</p>
      </div>

      <!-- 状态栏 -->
      <div v-if="activeTab" class="status-bar">
        <span>{{ activeTab.name }}</span>
        <span>{{ activeTab.modified ? '已修改' : '已保存' }}</span>
        <button v-if="activeTab.modified" @click="fileTreeStore.saveFile(activeTab.path)">
          保存 (Ctrl+S)
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useFileTreeStore } from '../stores/fileTree'
import type { FileTreeNode } from '../stores/fileTree'
import { useSessionStore } from '../stores/session'
import FileTree from '../components/file/FileTree.vue'

const fileTreeStore = useFileTreeStore()
const sessionStore = useSessionStore()
const editorContainer = ref<HTMLElement | null>(null)

const activeTab = computed(() =>
  fileTreeStore.openTabs.find(t => t.path === fileTreeStore.activeTabPath) ?? null
)

function initEditor(content: string) {
  if (!editorContainer.value) return

  // 清空旧内容
  editorContainer.value.innerHTML = ''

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

  textarea.value = content

  textarea.addEventListener('input', () => {
    if (fileTreeStore.activeTabPath) {
      fileTreeStore.updateContent(fileTreeStore.activeTabPath, textarea.value)
    }
  })

  textarea.addEventListener('keydown', (e) => {
    // Tab 键插入空格
    if (e.key === 'Tab') {
      e.preventDefault()
      const start = textarea.selectionStart
      const end = textarea.selectionEnd
      textarea.value = textarea.value.substring(0, start) + '  ' + textarea.value.substring(end)
      textarea.selectionStart = textarea.selectionEnd = start + 2
      if (fileTreeStore.activeTabPath) {
        fileTreeStore.updateContent(fileTreeStore.activeTabPath, textarea.value)
      }
    }
  })

  editorContainer.value.appendChild(textarea)
}

// 监听活跃 tab 切换，更新编辑器内容
watch(
  activeTab,
  (tab) => {
    if (tab) {
      // nextTick 等 DOM 更新
      setTimeout(() => {
        initEditor(tab.content)
      }, 0)
    }
  },
  { immediate: false }
)

// Ctrl+S 保存
function handleKeydown(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key === 's') {
    e.preventDefault()
    if (fileTreeStore.activeTabPath) {
      fileTreeStore.saveFile(fileTreeStore.activeTabPath)
    }
  }
}

function handleCloseTab(path: string) {
  const tab = fileTreeStore.openTabs.find(t => t.path === path)
  if (tab?.modified) {
    if (!confirm('文件有未保存的更改，确定要关闭吗？')) return
  }
  fileTreeStore.closeTab(path)
}

async function handleExpand(node: FileTreeNode) {
  if (node.isDir) {
    await fileTreeStore.loadDir(node.path)
  }
}

onMounted(async () => {
  window.addEventListener('keydown', handleKeydown)

  // 加载当前项目目录
  const workDir = sessionStore.activeSession?.workDir ?? '.'
  fileTreeStore.rootPath = workDir
  await fileTreeStore.loadDir(workDir)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>
