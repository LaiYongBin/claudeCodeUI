<script setup lang="ts">
import { computed, ref } from 'vue'

const props = defineProps<{
  workDir?: string
}>()

const isExpanded = ref(false)
const copied = ref(false)

const projectName = computed(() => {
  if (!props.workDir) return ''
  return props.workDir.split('/').filter(Boolean).pop() ?? props.workDir
})

const isLongPath = computed(() => (props.workDir?.length ?? 0) > 50)

const displayPath = computed(() => {
  if (!props.workDir) return ''
  if (isExpanded.value || !isLongPath.value) return props.workDir
  const parts = props.workDir.split('/')
  if (parts.length <= 3) return props.workDir
  return '.../' + parts.slice(-2).join('/')
})

async function copyPath(): Promise<void> {
  if (!props.workDir) return
  try {
    await navigator.clipboard.writeText(props.workDir)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1500)
  } catch {}
}
</script>

<template>
  <div class="project-info">
    <template v-if="workDir">
      <div class="project-info__name">{{ projectName }}</div>
      <div class="project-info__path-row">
        <span
          class="project-info__path"
          :title="workDir"
          @click="copyPath"
        >
          {{ displayPath }}
          <span class="project-info__copy-hint">{{ copied ? '已复制' : '点击复制' }}</span>
        </span>
        <button
          v-if="isLongPath"
          class="project-info__expand-btn"
          @click="isExpanded = !isExpanded"
          :title="isExpanded ? '折叠' : '展开'"
        >
          {{ isExpanded ? '收起' : '展开' }}
        </button>
      </div>
    </template>
    <div class="project-info__placeholder" v-else>
      未选择项目
    </div>
  </div>
</template>

<style scoped>
.project-info {
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.project-info__name {
  font-size: 16px;
  font-weight: 700;
  color: var(--color-text, #eee);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.project-info__path-row {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  flex-wrap: wrap;
}

.project-info__path {
  font-size: 12px;
  color: var(--color-text-secondary, #888);
  cursor: pointer;
  word-break: break-all;
  overflow-wrap: anywhere;
  position: relative;
  min-width: 0;
  flex: 1;
}

.project-info__copy-hint {
  display: none;
  font-size: 10px;
  color: var(--color-primary, #007bff);
  margin-left: 4px;
}

.project-info__path:hover .project-info__copy-hint {
  display: inline;
}

.project-info__expand-btn {
  background: transparent;
  border: none;
  color: var(--color-primary, #007bff);
  font-size: 11px;
  cursor: pointer;
  padding: 2px 4px;
  flex-shrink: 0;
  white-space: nowrap;
}

.project-info__expand-btn:hover {
  text-decoration: underline;
}

.project-info__placeholder {
  font-size: 14px;
  color: var(--color-text-secondary, #666);
  font-style: italic;
}
</style>
