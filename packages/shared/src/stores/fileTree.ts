import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getPlatform } from '../platform'

export interface FileTreeNode {
  name: string
  path: string
  isDir: boolean
  size: number
  modified: number
  children?: FileTreeNode[]
  expanded?: boolean
}

export interface FileTab {
  path: string
  name: string
  content: string
  savedContent: string
  modified: boolean
}

export const useFileTreeStore = defineStore('fileTree', () => {
  const rootPath = ref<string>('')
  const tree = ref<FileTreeNode[]>([])
  const openTabs = ref<FileTab[]>([])
  const activeTabPath = ref<string | null>(null)

  function findNode(nodes: FileTreeNode[], path: string): FileTreeNode | null {
    for (const node of nodes) {
      if (node.path === path) return node
      if (node.children) {
        const found = findNode(node.children, path)
        if (found) return found
      }
    }
    return null
  }

  function buildTree(entries: { name: string; path: string; isDir: boolean; size: number; modified: number }[]): FileTreeNode[] {
    return entries.map(entry => ({
      name: entry.name,
      path: entry.path,
      isDir: entry.isDir,
      size: entry.size,
      modified: entry.modified,
      children: entry.isDir ? [] : undefined,
      expanded: false,
    })).sort((a, b) => {
      // 目录排在前面
      if (a.isDir !== b.isDir) return a.isDir ? -1 : 1
      return a.name.localeCompare(b.name)
    })
  }

  async function loadDir(path: string): Promise<void> {
    const platform = getPlatform()
    try {
      const entries = await platform.fs.listDir(path)
      const nodes = buildTree(entries)

      if (path === rootPath.value || tree.value.length === 0) {
        tree.value = nodes
      } else {
        // 找到对应节点并填充 children
        const parentNode = findNode(tree.value, path)
        if (parentNode) {
          parentNode.children = nodes
          parentNode.expanded = true
        }
      }
    } catch (err) {
      console.error('loadDir failed:', err)
    }
  }

  async function openFile(path: string): Promise<void> {
    const platform = getPlatform()
    // 检查是否已打开
    const existing = openTabs.value.find(t => t.path === path)
    if (existing) {
      activeTabPath.value = path
      return
    }
    try {
      const content = await platform.fs.readFile(path)
      openTabs.value.push({
        path,
        name: path.split('/').pop() ?? path,
        content,
        savedContent: content,
        modified: false,
      })
      activeTabPath.value = path
    } catch (err) {
      console.error('openFile failed:', err)
    }
  }

  async function saveFile(path: string): Promise<void> {
    const tab = openTabs.value.find(t => t.path === path)
    if (!tab) return
    try {
      await getPlatform().fs.writeFile(path, tab.content)
      tab.savedContent = tab.content
      tab.modified = false
    } catch (err) {
      console.error('saveFile failed:', err)
    }
  }

  function closeTab(path: string): void {
    openTabs.value = openTabs.value.filter(t => t.path !== path)
    if (activeTabPath.value === path) {
      activeTabPath.value = openTabs.value[openTabs.value.length - 1]?.path ?? null
    }
  }

  function updateContent(path: string, newContent: string): void {
    const tab = openTabs.value.find(t => t.path === path)
    if (tab) {
      tab.content = newContent
      tab.modified = tab.content !== tab.savedContent
    }
  }

  function toggleExpand(path: string): void {
    const node = findNode(tree.value, path)
    if (node && node.isDir) {
      node.expanded = !node.expanded
    }
  }

  const activeTab = computed(() =>
    openTabs.value.find(t => t.path === activeTabPath.value) ?? null
  )

  return {
    rootPath,
    tree,
    openTabs,
    activeTabPath,
    activeTab,
    loadDir,
    openFile,
    saveFile,
    closeTab,
    updateContent,
    toggleExpand,
  }
})
