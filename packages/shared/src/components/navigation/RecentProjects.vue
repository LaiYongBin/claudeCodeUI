<template>
  <div class="recent-projects">
    <div class="recent-projects-title">最近项目</div>
    <div
      v-for="project in displayProjects"
      :key="project.path"
      class="recent-project-item"
      :title="project.path"
      @click="handleSelect(project.path)"
    >
      <div class="recent-project-name">{{ project.name }}</div>
      <div class="recent-project-path">{{ project.path }}</div>
    </div>
    <div v-if="displayProjects.length === 0" class="recent-project-empty">
      暂无最近项目
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useNavigationStore } from '../../stores/navigation'

const emit = defineEmits<{
  select: [path: string]
}>()

const navigationStore = useNavigationStore()

const displayProjects = computed(() =>
  navigationStore.recentProjects.slice(0, 10)
)

function handleSelect(path: string) {
  navigationStore.addRecentProject(path)
  emit('select', path)
}
</script>
