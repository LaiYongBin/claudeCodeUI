<script setup lang="ts">
import { onMounted } from 'vue'
import { ErrorBoundary } from '@claude-code-ui/shared'
import { useAuthStore, useThemeStore, useI18nStore, useSessionStore, useUpdateStore } from '@claude-code-ui/shared'

const authStore = useAuthStore()
const themeStore = useThemeStore()
const i18nStore = useI18nStore()
const sessionStore = useSessionStore()
const updateStore = useUpdateStore()

onMounted(async () => {
  // 1. 加载主题配置
  themeStore.loadFromStorage()

  // 2. 加载语言配置
  i18nStore.loadFromStorage()
  await i18nStore.setLocale(i18nStore.locale)

  // 3. 认证检测
  await authStore.detectEnvAuth()

  // 4. 恢复会话
  sessionStore.loadFromStorage()

  // 5. 自动检测更新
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
