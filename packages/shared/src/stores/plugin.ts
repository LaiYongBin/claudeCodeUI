import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Plugin } from '../types'

export const usePluginStore = defineStore('plugin', () => {
  const plugins = ref<Plugin[]>([])
  const loading = ref(false)

  async function loadPlugins(): Promise<void> {
    loading.value = true
    try {
      const res = await fetch('/api/plugins')
      if (res.ok) {
        const data = await res.json()
        if (Array.isArray(data)) {
          plugins.value = data as Plugin[]
        }
      }
    } catch { /* 网络失败时跳过 */ } finally {
      loading.value = false
    }
  }

  function togglePlugin(id: string): void {
    const plugin = plugins.value.find(p => p.id === id)
    if (plugin) {
      plugin.enabled = !plugin.enabled
    }
  }

  function updateConfig(id: string, config: Record<string, unknown>): void {
    const plugin = plugins.value.find(p => p.id === id)
    if (plugin) {
      plugin.config = { ...plugin.config, ...config }
    }
  }

  function uninstallPlugin(id: string): void {
    plugins.value = plugins.value.filter(p => p.id !== id)
  }

  return { plugins, loading, loadPlugins, togglePlugin, updateConfig, uninstallPlugin }
})
