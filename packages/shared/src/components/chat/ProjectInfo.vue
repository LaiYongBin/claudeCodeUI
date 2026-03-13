<script setup lang="ts">
import { computed } from 'vue'
import { getProjectName } from '../../utils'

const props = defineProps<{
  workDir?: string
}>()

const projectName = computed(() => {
  if (!props.workDir) return '未选择项目'
  return getProjectName(props.workDir)
})
</script>

<template>
  <div class="project-info">
    <span class="project-info__name">{{ projectName }}</span>
    <span v-if="workDir" class="project-info__path" :title="workDir">{{ workDir }}</span>
  </div>
</template>
