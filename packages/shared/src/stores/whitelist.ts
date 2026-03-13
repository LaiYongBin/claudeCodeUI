import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { WhitelistEntry } from '../types'
import { generateId } from '../utils'

const STORAGE_KEY = 'claude-code-ui:whitelist'

export const useWhitelistStore = defineStore('whitelist', () => {
  const entries = ref<WhitelistEntry[]>([])

  function isWhitelisted(command: string): boolean {
    return entries.value.some((e) => {
      // 支持简单的字符串匹配：包含匹配或完全匹配
      return command.includes(e.pattern) || command === e.pattern
    })
  }

  function addEntry(pattern: string, description?: string): void {
    // 避免重复添加相同 pattern
    const exists = entries.value.some((e) => e.pattern === pattern)
    if (exists) return
    entries.value.push({
      id: generateId(),
      pattern,
      description,
      addedAt: Date.now(),
    })
    saveToStorage()
  }

  function removeEntry(id: string): void {
    entries.value = entries.value.filter((e) => e.id !== id)
    saveToStorage()
  }

  function loadFromStorage(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const stored = JSON.parse(raw)
      if (Array.isArray(stored)) {
        entries.value = stored as WhitelistEntry[]
      }
    } catch {
      // 解析失败，忽略
    }
  }

  function saveToStorage(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.value))
    } catch {
      // 存储失败，忽略
    }
  }

  function clearAll(): void {
    entries.value = []
    saveToStorage()
  }

  return {
    entries,
    isWhitelisted,
    addEntry,
    removeEntry,
    loadFromStorage,
    saveToStorage,
    clearAll,
  }
})
