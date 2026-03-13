import { createRouter, createWebHashHistory } from 'vue-router'
import { setupAuthGuard } from './guards'

export const router = createRouter({
  history: createWebHashHistory(), // hash 模式兼容 Wails
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('../components/auth/LoginPage.vue'),
      meta: { requiresAuth: false },
    },
    { path: '/', redirect: '/chat' },
    {
      path: '/chat',
      name: 'Chat',
      component: () => import('../views/ChatView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/settings',
      name: 'Settings',
      component: () => import('../views/SettingsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/settings/mcp',
      name: 'McpSettings',
      component: () => import('../views/McpSettingsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/settings/plugins',
      name: 'PluginSettings',
      component: () => import('../views/PluginSettingsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/settings/whitelist',
      name: 'WhitelistSettings',
      component: () => import('../views/WhitelistSettingsView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/settings/claude-md',
      name: 'ClaudeMdEditor',
      component: () => import('../views/ClaudeMdEditorView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/settings/file-editor',
      name: 'FileEditor',
      component: () => import('../views/FileEditorView.vue'),
      meta: { requiresAuth: true },
    },
  ],
})

setupAuthGuard(router)

export default router
