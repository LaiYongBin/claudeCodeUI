<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ErrorBoundary } from '@claude-code-ui/shared'
import { useAuthStore } from '@claude-code-ui/shared'
import { useThemeStore } from '@claude-code-ui/shared'
import { useI18nStore } from '@claude-code-ui/shared'
import { useSessionStore } from '@claude-code-ui/shared'
import { useUpdateStore } from '@claude-code-ui/shared'

const authStore = useAuthStore()
const themeStore = useThemeStore()
const i18nStore = useI18nStore()
const sessionStore = useSessionStore()
const updateStore = useUpdateStore()
const route = useRoute()
const router = useRouter()

onMounted(async () => {
  // 1. 加载主题配置
  themeStore.loadFromStorage()

  // 2. 加载语言配置
  i18nStore.loadFromStorage()
  await i18nStore.setLocale(i18nStore.locale)

  // 3. 认证检测（环境变量）
  await authStore.detectEnvAuth()

  // 4. 恢复会话（localStorage 同步 + 服务端合并）
  sessionStore.loadFromStorage()
  await sessionStore.loadFromServer().catch(() => {})

  // 5. 从 URL 恢复活跃会话，并强制拉取最新消息
  const sessionIdFromUrl = route.query.s as string | undefined
  if (sessionIdFromUrl && sessionStore.sessions.find((s) => s.id === sessionIdFromUrl)) {
    sessionStore.switchSession(sessionIdFromUrl)
    sessionStore.loadSessionMessages(sessionIdFromUrl, true).catch(() => {})
  } else if (sessionStore.activeSessionId) {
    // 有活跃会话但 URL 里没有 ?s=，补全 URL
    if (route.path === '/chat') {
      router.replace({ path: '/chat', query: { s: sessionStore.activeSessionId } })
    }
    // 同样强制拉取最新消息
    sessionStore.loadSessionMessages(sessionStore.activeSessionId, true).catch(() => {})
  }

  // 6. 自动检测更新
  if (updateStore.autoCheckEnabled) {
    updateStore.checkForUpdates()
  }
})
</script>

<template>
  <ErrorBoundary>
    <RouterView />
  </ErrorBoundary>
</template>
