<template>
  <div class="file-tree">
    <FileTreeNodeItem
      v-for="node in nodes"
      :key="node.path"
      :node="node"
      @open="emit('open', $event)"
      @expand="emit('expand', $event)"
    />
  </div>
</template>

<script setup lang="ts">
import type { FileTreeNode } from '../../stores/fileTree'
import FileTreeNodeItem from './FileTreeNodeItem.vue'

defineProps<{
  nodes: FileTreeNode[]
}>()

const emit = defineEmits<{
  open: [path: string]
  expand: [node: FileTreeNode]
}>()
</script>
