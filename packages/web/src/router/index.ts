import { createRouter, createWebHistory } from 'vue-router'
import {
  AppLayout,
  ChatView,
  SettingsView,
  ClaudeMdEditorView,
  FileEditorView,
  McpSettingsView,
  PluginSettingsView,
  WhitelistSettingsView,
} from '@claude-code-ui/shared'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: AppLayout,
      children: [
        { path: '', redirect: '/chat' },
        { path: 'chat', name: 'Chat', component: ChatView },
        { path: 'settings', name: 'Settings', component: SettingsView },
        { path: 'editor', name: 'FileEditor', component: FileEditorView },
        { path: 'settings/claude-md', name: 'ClaudeMdEditor', component: ClaudeMdEditorView },
        { path: 'settings/mcp', name: 'McpSettings', component: McpSettingsView },
        { path: 'settings/plugins', name: 'PluginSettings', component: PluginSettingsView },
        { path: 'settings/whitelist', name: 'WhitelistSettings', component: WhitelistSettingsView },
      ],
    },
  ],
})
