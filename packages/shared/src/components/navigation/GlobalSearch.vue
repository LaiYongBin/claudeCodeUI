<template>
  <div class="global-search">
    <!-- 触发按钮 -->
    <button class="global-search-trigger" @click="openSearch">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="11" cy="11" r="8" stroke="currentColor" stroke-width="2" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </svg>
      搜索...
      <span class="global-search-shortcut">⌘K</span>
    </button>

    <!-- 搜索模态框 -->
    <Teleport to="body">
      <div v-if="isOpen" class="global-search-overlay" @click.self="closeSearch">
        <div class="global-search-modal" @keydown="handleModalKeydown">
          <!-- 输入框 -->
          <div class="global-search-input-wrapper">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="11" cy="11" r="8" stroke="currentColor" stroke-width="2" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
            <input
              ref="searchInput"
              v-model="query"
              class="global-search-input"
              type="text"
              placeholder="搜索会话、项目..."
              autocomplete="off"
              @input="onInput"
            />
          </div>

          <!-- 搜索结果 -->
          <div class="global-search-results">
            <template v-if="hasResults">
              <!-- 会话结果 -->
              <div v-if="results.sessions.length > 0" class="global-search-group">
                <div class="global-search-group-title">会话</div>
                <div
                  v-for="(session, i) in results.sessions"
                  :key="session.id"
                  class="global-search-item"
                  :class="{ 'global-search-item--active': activeIndex === getIndex('sessions', i) }"
                  @click="selectSession(session)"
                  @mouseenter="activeIndex = getIndex('sessions', i)"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
                  </svg>
                  <div>
                    <div class="global-search-item-title">{{ session.title }}</div>
                    <div class="global-search-item-subtitle">{{ session.projectName }}</div>
                  </div>
                </div>
              </div>

              <!-- 项目结果 -->
              <div v-if="results.projects.length > 0" class="global-search-group">
                <div class="global-search-group-title">项目</div>
                <div
                  v-for="(project, i) in results.projects"
                  :key="project.path"
                  class="global-search-item"
                  :class="{ 'global-search-item--active': activeIndex === getIndex('projects', i) }"
                  @click="selectProject(project)"
                  @mouseenter="activeIndex = getIndex('projects', i)"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22 19C22 19.5304 21.7893 20.0391 21.4142 20.4142C21.0391 20.7893 20.5304 21 20 21H4C3.46957 21 2.96086 20.7893 2.58579 20.4142C2.21071 20.0391 2 19.5304 2 19V5C2 4.46957 2.21071 3.96086 2.58579 3.58579C2.96086 3.21071 3.46957 3 4 3H9L11 6H20C20.5304 6 21.0391 6.21071 21.4142 6.58579C21.7893 6.96086 22 7.46957 22 8V19Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
                  </svg>
                  <div>
                    <div class="global-search-item-title">{{ project.name }}</div>
                    <div class="global-search-item-subtitle">{{ project.path }}</div>
                  </div>
                </div>
              </div>
            </template>

            <!-- 无结果 -->
            <div v-else-if="query.trim()" class="global-search-empty">
              未找到"{{ query }}"相关结果
            </div>

            <!-- 初始状态：显示最近项目 -->
            <div v-else-if="navigationStore.recentProjects.length > 0" class="global-search-group">
              <div class="global-search-group-title">最近项目</div>
              <div
                v-for="(project, i) in navigationStore.recentProjects.slice(0, 5)"
                :key="project.path"
                class="global-search-item"
                :class="{ 'global-search-item--active': activeIndex === i }"
                @click="selectProject(project)"
                @mouseenter="activeIndex = i"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22 19C22 19.5304 21.7893 20.0391 21.4142 20.4142C21.0391 20.7893 20.5304 21 20 21H4C3.46957 21 2.96086 20.7893 2.58579 20.4142C2.21071 20.0391 2 19.5304 2 19V5C2 4.46957 2.21071 3.96086 2.58579 3.58579C2.96086 3.21071 3.46957 3 4 3H9L11 6H20C20.5304 6 21.0391 6.21071 21.4142 6.58579C21.7893 6.96086 22 7.46957 22 8V19Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
                </svg>
                <div>
                  <div class="global-search-item-title">{{ project.name }}</div>
                  <div class="global-search-item-subtitle">{{ project.path }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useNavigationStore } from '../../stores/navigation'
import { useSessionStore } from '../../stores/session'
import type { RecentSession, RecentProject } from '../../stores/navigation'

const router = useRouter()
const navigationStore = useNavigationStore()
const sessionStore = useSessionStore()

const isOpen = ref(false)
const query = ref('')
const activeIndex = ref(0)
const searchInput = ref<HTMLInputElement | null>(null)

const results = computed(() => navigationStore.searchAll(query.value))

const hasResults = computed(() =>
  results.value.sessions.length > 0 || results.value.projects.length > 0
)

const totalResults = computed(() =>
  results.value.sessions.length + results.value.projects.length
)

function getIndex(group: 'sessions' | 'projects', itemIndex: number): number {
  if (group === 'sessions') return itemIndex
  return results.value.sessions.length + itemIndex
}

function openSearch() {
  isOpen.value = true
  query.value = ''
  activeIndex.value = 0
  nextTick(() => {
    searchInput.value?.focus()
  })
}

function closeSearch() {
  isOpen.value = false
  query.value = ''
}

function onInput() {
  activeIndex.value = 0
}

function selectSession(session: RecentSession) {
  sessionStore.switchSession(session.id)
  router.push('/chat')
  closeSearch()
}

function selectProject(project: RecentProject) {
  navigationStore.addRecentProject(project.path)
  closeSearch()
}

function handleModalKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    closeSearch()
    return
  }
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    const max = query.value.trim()
      ? totalResults.value - 1
      : Math.min(navigationStore.recentProjects.length, 5) - 1
    activeIndex.value = Math.min(activeIndex.value + 1, max)
    return
  }
  if (e.key === 'ArrowUp') {
    e.preventDefault()
    activeIndex.value = Math.max(activeIndex.value - 1, 0)
    return
  }
  if (e.key === 'Enter') {
    e.preventDefault()
    const idx = activeIndex.value
    if (query.value.trim()) {
      if (idx < results.value.sessions.length) {
        selectSession(results.value.sessions[idx])
      } else {
        const projectIdx = idx - results.value.sessions.length
        const project = results.value.projects[projectIdx]
        if (project) selectProject(project)
      }
    } else {
      const project = navigationStore.recentProjects[idx]
      if (project) selectProject(project)
    }
  }
}

// 全局 Ctrl+K 快捷键
function handleGlobalKeydown(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault()
    if (isOpen.value) {
      closeSearch()
    } else {
      openSearch()
    }
  }
}

onMounted(() => window.addEventListener('keydown', handleGlobalKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleGlobalKeydown))
</script>
