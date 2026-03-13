<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  url: string
}>()

const domain = computed(() => {
  try {
    return new URL(props.url).hostname
  } catch {
    return props.url
  }
})

const truncatedUrl = computed(() => {
  if (props.url.length <= 60) return props.url
  return props.url.slice(0, 57) + '...'
})

function openUrl(): void {
  window.open(props.url, '_blank', 'noopener,noreferrer')
}
</script>

<template>
  <div class="link-block" @click="openUrl" role="link" tabindex="0" @keydown.enter="openUrl">
    <span class="link-block__icon">&#128279;</span>
    <div class="link-block__content">
      <span class="link-block__domain">{{ domain }}</span>
      <span class="link-block__url" :title="url">{{ truncatedUrl }}</span>
    </div>
    <span class="link-block__external">&#8599;</span>
  </div>
</template>

<style scoped>
.link-block {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid var(--color-border, #333);
  border-radius: 8px;
  background: var(--color-surface, #1e1e1e);
  cursor: pointer;
  text-decoration: none;
  color: var(--color-text, #eee);
  transition: border-color 0.2s, background 0.2s;
  max-width: 100%;
}

.link-block:hover {
  border-color: var(--color-primary, #007bff);
  background: var(--color-bg-alt, #2a2a2a);
}

.link-block:focus {
  outline: 2px solid var(--color-primary, #007bff);
  outline-offset: 2px;
}

.link-block__icon {
  font-size: 14px;
  flex-shrink: 0;
}

.link-block__content {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1;
}

.link-block__domain {
  font-size: 12px;
  font-weight: 600;
  color: var(--color-primary, #007bff);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.link-block__url {
  font-size: 11px;
  color: var(--color-text-secondary, #888);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.link-block__external {
  font-size: 12px;
  color: var(--color-text-secondary, #888);
  flex-shrink: 0;
}
</style>
