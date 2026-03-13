<template>
  <div v-if="updateStore.hasUpdate && !dismissed" class="update-banner">
    <span class="update-banner-text">
      发现新版本 v{{ updateStore.latestVersion }}
    </span>
    <div class="update-banner-actions">
      <button class="btn btn--secondary btn--sm" @click="showChangelog = true">
        查看更新日志
      </button>
      <button class="btn btn--primary btn--sm" @click="updateStore.openDownloadPage">
        下载新版本
      </button>
      <button class="update-banner-close" title="关闭" @click="dismissed = true">
        ×
      </button>
    </div>

    <!-- 更新日志对话框 -->
    <ChangelogDialog
      v-if="showChangelog"
      @close="showChangelog = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useUpdateStore } from '../../stores/update'
import ChangelogDialog from './ChangelogDialog.vue'

const updateStore = useUpdateStore()
const dismissed = ref(false)
const showChangelog = ref(false)
</script>
