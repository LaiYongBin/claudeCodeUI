import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { CustomCommand, StrategyTemplate } from '../types'

// 内置 Claude Code 命令列表
export const BUILTIN_COMMANDS = [
  { name: '/help', description: '显示帮助信息' },
  { name: '/clear', description: '清除对话历史（保留系统提示）' },
  { name: '/compact', description: '压缩对话以节省上下文' },
  { name: '/status', description: '显示当前状态' },
  { name: '/permissions', description: '查看当前权限设置' },
  { name: '/model', description: '切换模型' },
  { name: '/login', description: '登录 Claude 账号' },
  { name: '/logout', description: '退出登录' },
] as const

const STORAGE_KEY_COMMANDS = 'claude-code-ui:custom-commands'
const STORAGE_KEY_STRATEGIES = 'claude-code-ui:strategies'

export const useCommandStore = defineStore('command', () => {
  const customCommands = ref<CustomCommand[]>([])
  const strategies = ref<StrategyTemplate[]>([])

  function generateId(): string {
    return `cmd-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  }

  function generateStrategyId(): string {
    return `stg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  }

  function addCustomCommand(cmd: Omit<CustomCommand, 'id'>): void {
    customCommands.value.push({
      ...cmd,
      id: generateId(),
    })
    saveToStorage()
  }

  function removeCustomCommand(id: string): void {
    customCommands.value = customCommands.value.filter(c => c.id !== id)
    saveToStorage()
  }

  function updateCustomCommand(id: string, updates: Partial<Omit<CustomCommand, 'id'>>): void {
    const idx = customCommands.value.findIndex(c => c.id === id)
    if (idx !== -1) {
      customCommands.value[idx] = { ...customCommands.value[idx], ...updates }
      saveToStorage()
    }
  }

  function addStrategy(strategy: Omit<StrategyTemplate, 'id'>): void {
    strategies.value.push({
      ...strategy,
      id: generateStrategyId(),
    })
    saveToStorage()
  }

  function removeStrategy(id: string): void {
    strategies.value = strategies.value.filter(s => s.id !== id)
    saveToStorage()
  }

  function updateStrategy(id: string, updates: Partial<Omit<StrategyTemplate, 'id'>>): void {
    const idx = strategies.value.findIndex(s => s.id === id)
    if (idx !== -1) {
      strategies.value[idx] = { ...strategies.value[idx], ...updates }
      saveToStorage()
    }
  }

  function loadFromStorage(): void {
    try {
      const rawCommands = localStorage.getItem(STORAGE_KEY_COMMANDS)
      if (rawCommands) customCommands.value = JSON.parse(rawCommands)
    } catch {}
    try {
      const rawStrategies = localStorage.getItem(STORAGE_KEY_STRATEGIES)
      if (rawStrategies) strategies.value = JSON.parse(rawStrategies)
    } catch {}
  }

  function saveToStorage(): void {
    try {
      localStorage.setItem(STORAGE_KEY_COMMANDS, JSON.stringify(customCommands.value))
      localStorage.setItem(STORAGE_KEY_STRATEGIES, JSON.stringify(strategies.value))
    } catch {}
  }

  loadFromStorage()

  return {
    customCommands,
    strategies,
    BUILTIN_COMMANDS,
    addCustomCommand,
    removeCustomCommand,
    updateCustomCommand,
    addStrategy,
    removeStrategy,
    updateStrategy,
  }
})
