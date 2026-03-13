<script setup lang="ts">
import type { Attachment } from '../../composables/useRichInput'

defineProps<{
  attachments: Attachment[]
}>()

const emit = defineEmits<{
  remove: [id: string]
}>()

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`
}
</script>

<template>
  <div class="attachment-preview" v-if="attachments.length > 0">
    <div class="attachment-list">
      <div
        class="attachment-item"
        v-for="attachment in attachments"
        :key="attachment.id"
      >
        <!-- 删除按钮 -->
        <button
          class="attachment-item__remove"
          title="删除"
          @click="emit('remove', attachment.id)"
        >
          &#10005;
        </button>

        <!-- 图片缩略图 -->
        <template v-if="attachment.type === 'image'">
          <img
            class="attachment-item__image"
            :src="`data:${attachment.mimeType};base64,${attachment.data}`"
            :alt="attachment.name"
          />
        </template>

        <!-- 文件图标 -->
        <template v-else>
          <div class="attachment-item__file">
            <span class="attachment-item__file-icon">&#128196;</span>
            <div class="attachment-item__file-info">
              <span class="attachment-item__file-name" :title="attachment.name">
                {{ attachment.name }}
              </span>
              <span class="attachment-item__file-size">{{ formatSize(attachment.size) }}</span>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.attachment-preview {
  width: 100%;
  overflow-x: auto;
}

.attachment-list {
  display: flex;
  flex-direction: row;
  gap: 8px;
  padding: 8px 0;
  min-width: 0;
}

.attachment-item {
  position: relative;
  flex-shrink: 0;
  border: 1px solid var(--color-border, #333);
  border-radius: 6px;
  overflow: hidden;
  background: var(--color-surface, #1e1e1e);
}

.attachment-item__remove {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  border: none;
  cursor: pointer;
  font-size: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  z-index: 1;
  padding: 0;
}

.attachment-item__remove:hover {
  background: rgba(239, 68, 68, 0.8);
}

.attachment-item__image {
  display: block;
  max-height: 80px;
  max-width: 120px;
  object-fit: cover;
}

.attachment-item__file {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  padding-right: 28px;
}

.attachment-item__file-icon {
  font-size: 20px;
  flex-shrink: 0;
}

.attachment-item__file-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-width: 120px;
}

.attachment-item__file-name {
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.attachment-item__file-size {
  font-size: 11px;
  color: var(--color-text-secondary, #888);
}
</style>
