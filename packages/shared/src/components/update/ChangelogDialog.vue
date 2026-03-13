<template>
  <Teleport to="body">
    <div class="changelog-dialog-overlay" @click.self="emit('close')">
      <div class="changelog-dialog">
        <!-- 标题 -->
        <div class="changelog-dialog-header">
          <h3>更新日志</h3>
          <button class="update-banner-close" title="关闭" @click="emit('close')">×</button>
        </div>

        <!-- 版本信息 -->
        <div class="changelog-version-info">
          <span>
            当前版本：
            <span class="changelog-version-badge changelog-version-badge--current">
              v{{ updateStore.currentVersion }}
            </span>
          </span>
          <span>
            最新版本：
            <span class="changelog-version-badge changelog-version-badge--latest">
              v{{ updateStore.latestVersion }}
            </span>
          </span>
        </div>

        <!-- 更新日志内容 -->
        <div
          class="changelog-content markdown-body"
          v-html="renderedNotes"
        />

        <!-- 操作按钮 -->
        <div class="changelog-dialog-actions">
          <button class="btn btn--secondary" @click="emit('close')">关闭</button>
          <button class="btn btn--primary" @click="handleDownload">下载新版本</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useUpdateStore } from '../../stores/update'
import { renderMarkdown } from '../../utils/markdown'

const emit = defineEmits<{
  close: []
}>()

const updateStore = useUpdateStore()

const renderedNotes = computed(() =>
  updateStore.releaseNotes
    ? renderMarkdown(updateStore.releaseNotes)
    : '<p>暂无更新说明。</p>'
)

function handleDownload() {
  updateStore.openDownloadPage()
  emit('close')
}
</script>
