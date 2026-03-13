<template>
  <div class="app-layout" :data-layout="themeStore.layout">
    <!-- 侧边栏 -->
    <aside class="app-sidebar" :class="{ 'app-sidebar--collapsed': sidebarCollapsed }">
      <!-- Logo + 收起按钮 -->
      <div class="sidebar-header">
        <div class="app-logo">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="12" cy="12" r="10" fill="var(--color-primary, #6366f1)" />
            <path
              d="M8 12C8 9.79 9.79 8 12 8s4 1.79 4 4-1.79 4-4 4"
              stroke="white"
              stroke-width="2"
              stroke-linecap="round"
            />
            <circle cx="12" cy="12" r="2" fill="white" />
          </svg>
          <span v-show="!sidebarCollapsed" class="app-logo-text">Claude Code UI</span>
        </div>
        <button
          class="sidebar-toggle"
          :title="sidebarCollapsed ? '展开侧边栏' : '收起侧边栏'"
          @click="sidebarCollapsed = !sidebarCollapsed"
        >
          <span class="sidebar-toggle-icon">{{ sidebarCollapsed ? '›' : '‹' }}</span>
        </button>
      </div>

      <!-- 会话列表 -->
      <div class="sidebar-session-list">
        <SessionList v-show="!sidebarCollapsed" @select="navigateToSession" />
      </div>

      <!-- 底部导航 -->
      <nav class="sidebar-nav">
        <RouterLink to="/settings/mcp" title="MCP 服务器" class="sidebar-nav-link">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" stroke-width="2" />
            <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" stroke-width="2" />
            <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" stroke-width="2" />
            <circle cx="17.5" cy="17.5" r="3.5" stroke="currentColor" stroke-width="2" />
          </svg>
          <span v-show="!sidebarCollapsed">MCP 服务器</span>
        </RouterLink>
        <RouterLink to="/settings/plugins" title="插件" class="sidebar-nav-link">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
              stroke="currentColor"
              stroke-width="2"
              stroke-linejoin="round"
            />
          </svg>
          <span v-show="!sidebarCollapsed">插件</span>
        </RouterLink>
        <RouterLink to="/settings/claude-md" title="CLAUDE.md" class="sidebar-nav-link">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z"
              stroke="currentColor"
              stroke-width="2"
              stroke-linejoin="round"
            />
            <polyline points="14 2 14 8 20 8" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
            <line x1="16" y1="13" x2="8" y2="13" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            <line x1="16" y1="17" x2="8" y2="17" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            <polyline points="10 9 9 9 8 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
          <span v-show="!sidebarCollapsed">CLAUDE.md</span>
        </RouterLink>
        <RouterLink to="/settings" title="设置" class="sidebar-nav-link">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2" />
            <path
              d="M12 2V4M12 20V22M4.22 4.22L5.64 5.64M18.36 18.36L19.78 19.78M2 12H4M20 12H22M4.22 19.78L5.64 18.36M18.36 5.64L19.78 4.22"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
            />
          </svg>
          <span v-show="!sidebarCollapsed">设置</span>
        </RouterLink>
      </nav>
    </aside>

    <!-- 主内容区 -->
    <main class="app-main">
      <!-- 顶部栏 -->
      <header class="app-topbar">
        <button
          class="btn btn--icon"
          title="新建会话 (Ctrl+N)"
          @click="createNewSession"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <line x1="12" y1="5" x2="12" y2="19" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            <line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
        </button>
        <div class="topbar-spacer" />
        <GlobalSearch />
        <UpdateBanner />
      </header>

      <!-- 路由内容 -->
      <div class="app-content">
        <RouterView />
      </div>
    </main>

    <!-- 新建会话目录对话框 -->
    <div v-if="showNewSessionDialog" class="dialog-overlay" @click.self="showNewSessionDialog = false">
      <div class="dialog new-session-dialog">
        <div class="new-session-dialog__header">
          <span class="dialog__title">新建会话</span>
          <button class="btn btn--icon btn--icon-sm" title="关闭" @click="showNewSessionDialog = false">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
        </div>
        <div class="new-session-dialog__body">
          <div class="form-field">
            <label>工作目录</label>
            <input
              ref="dirInputRef"
              v-model="newSessionDir"
              type="text"
              placeholder="例如：/Users/you/my-project"
              @keydown.enter="confirmNewSession"
              @keydown.escape="showNewSessionDialog = false"
            />
            <p class="new-session-dialog__hint">Claude Code 将在此目录下运行</p>
          </div>
        </div>
        <div class="new-session-dialog__footer">
          <button class="btn btn--secondary" @click="showNewSessionDialog = false">取消</button>
          <button class="btn btn--primary" :disabled="!newSessionDir.trim()" @click="confirmNewSession">创建</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, onMounted, onUnmounted } from 'vue'
import { useRouter, RouterLink, RouterView } from 'vue-router'
import { useThemeStore } from '../../stores/theme'
import { useSessionStore } from '../../stores/session'
import { useNavigationStore } from '../../stores/navigation'
import SessionList from '../session/SessionList.vue'
import GlobalSearch from '../navigation/GlobalSearch.vue'
import UpdateBanner from '../update/UpdateBanner.vue'

const router = useRouter()
const themeStore = useThemeStore()
const sessionStore = useSessionStore()
const navigationStore = useNavigationStore()
const sidebarCollapsed = ref(false)

// 新建会话对话框
const showNewSessionDialog = ref(false)
const newSessionDir = ref('')
const dirInputRef = ref<HTMLInputElement | null>(null)

function navigateToSession(sessionId: string) {
  // force=true：每次显式选择都重新从服务端拉取最新消息
  sessionStore.loadSessionMessages(sessionId, true).catch(() => {})
  router.push({ path: '/chat', query: { s: sessionId } })
}

function createNewSession() {
  // 默认填入当前活跃会话的目录
  newSessionDir.value = sessionStore.activeSession?.workDir ?? ''
  showNewSessionDialog.value = true
  nextTick(() => dirInputRef.value?.focus())
}

function confirmNewSession() {
  const workDir = newSessionDir.value.trim()
  if (!workDir) return
  const session = sessionStore.createSession(workDir)
  showNewSessionDialog.value = false
  newSessionDir.value = ''
  router.push({ path: '/chat', query: { s: session.id } })
}

// 监听路由变化，记录导航历史
router.afterEach((to) => {
  navigationStore.history.push(to.fullPath)
  navigationStore.historyIndex = navigationStore.history.length - 1
  // 记录最近访问的项目
  const workDir = sessionStore.activeSession?.workDir
  if (workDir) {
    navigationStore.addRecentProject(workDir)
  }
})

// 全局键盘快捷键
function handleKeydown(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
    e.preventDefault()
    createNewSession()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => window.removeEventListener('keydown', handleKeydown))
</script>
