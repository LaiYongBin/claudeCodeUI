<template>
  <div>
    <!-- 节点行 -->
    <div
      class="file-tree-node"
      :class="{ 'file-tree-node--dir': node.isDir }"
      :title="node.path"
      @click="handleClick"
    >
      <!-- 展开/折叠箭头（仅目录有） -->
      <span
        v-if="node.isDir"
        class="file-tree-node-arrow"
        :class="{ 'file-tree-node-arrow--expanded': node.expanded }"
      >
        ›
      </span>
      <span v-else class="file-tree-node-arrow" />

      <!-- 文件图标 -->
      <span class="file-tree-node-icon">
        <template v-if="node.isDir">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M22 19C22 19.5304 21.7893 20.0391 21.4142 20.4142C21.0391 20.7893 20.5304 21 20 21H4C3.46957 21 2.96086 20.7893 2.58579 20.4142C2.21071 20.0391 2 19.5304 2 19V5C2 4.46957 2.21071 3.96086 2.58579 3.58579C2.96086 3.21071 3.46957 3 4 3H9L11 6H20C20.5304 6 21.0391 6.21071 21.4142 6.58579C21.7893 6.96086 22 7.46957 22 8V19Z"
              :fill="node.expanded ? 'rgba(99,102,241,0.3)' : 'transparent'"
              stroke="currentColor"
              stroke-width="2"
              stroke-linejoin="round"
            />
          </svg>
        </template>
        <template v-else>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z"
              :stroke="getFileColor(node.name)"
              stroke-width="2"
              stroke-linejoin="round"
            />
            <polyline points="14 2 14 8 20 8" :stroke="getFileColor(node.name)" stroke-width="2" stroke-linejoin="round" />
          </svg>
        </template>
      </span>

      <!-- 文件/目录名 -->
      <span class="file-tree-node-name">{{ node.name }}</span>
    </div>

    <!-- 子节点（目录展开后显示） -->
    <div v-if="node.isDir && node.expanded && node.children" class="file-tree-children">
      <FileTreeNodeItem
        v-for="child in node.children"
        :key="child.path"
        :node="child"
        @open="emit('open', $event)"
        @expand="emit('expand', $event)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { FileTreeNode } from '../../stores/fileTree'

const props = defineProps<{
  node: FileTreeNode
}>()

const emit = defineEmits<{
  open: [path: string]
  expand: [node: FileTreeNode]
}>()

function handleClick() {
  if (props.node.isDir) {
    emit('expand', props.node)
  } else {
    emit('open', props.node.path)
  }
}

function getFileColor(name: string): string {
  const ext = name.split('.').pop()?.toLowerCase() ?? ''
  const colorMap: Record<string, string> = {
    'ts': '#3178c6',
    'tsx': '#3178c6',
    'vue': '#42b883',
    'js': '#f7df1e',
    'jsx': '#61dafb',
    'json': '#fbc02d',
    'md': '#78909c',
    'css': '#e91e63',
    'scss': '#e91e63',
    'html': '#e44d26',
    'py': '#3572a5',
    'go': '#00add8',
    'rs': '#dea584',
  }
  return colorMap[ext] ?? 'currentColor'
}
</script>
