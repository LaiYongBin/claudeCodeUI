import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const STORAGE_KEY_AUTO_CHECK = 'claude-code-ui:auto-check-updates'
const GITHUB_RELEASES_API = 'https://api.github.com/repos/your-username/claude-code-ui/releases/latest'

export const useUpdateStore = defineStore('update', () => {
  const currentVersion = ref('0.1.0')
  const latestVersion = ref<string | null>(null)
  const releaseNotes = ref('')
  const downloadUrl = ref('')
  const isChecking = ref(false)
  const autoCheckEnabled = ref(true)

  const hasUpdate = computed(() =>
    latestVersion.value !== null && compareVersions(latestVersion.value, currentVersion.value) > 0
  )

  function compareVersions(a: string, b: string): number {
    const pa = a.split('.').map(Number)
    const pb = b.split('.').map(Number)
    for (let i = 0; i < 3; i++) {
      const ai = pa[i] ?? 0
      const bi = pb[i] ?? 0
      if (ai > bi) return 1
      if (ai < bi) return -1
    }
    return 0
  }

  async function checkForUpdates(): Promise<void> {
    if (isChecking.value) return
    isChecking.value = true
    try {
      const response = await fetch(GITHUB_RELEASES_API)
      if (!response.ok) return
      const data = await response.json()
      latestVersion.value = data.tag_name?.replace(/^v/, '') ?? null
      releaseNotes.value = data.body ?? ''
      downloadUrl.value = data.html_url ?? ''
    } catch {
      // 静默失败，不影响用户体验
    } finally {
      isChecking.value = false
    }
  }

  function openDownloadPage(): void {
    if (downloadUrl.value) {
      window.open(downloadUrl.value, '_blank')
    }
  }

  function loadFromStorage(): void {
    try {
      const enabled = localStorage.getItem(STORAGE_KEY_AUTO_CHECK)
      autoCheckEnabled.value = enabled !== 'false'
    } catch {
      // 忽略
    }
  }

  function setAutoCheck(enabled: boolean): void {
    autoCheckEnabled.value = enabled
    try {
      localStorage.setItem(STORAGE_KEY_AUTO_CHECK, String(enabled))
    } catch {
      // 忽略
    }
  }

  // 初始化时加载配置
  loadFromStorage()

  return {
    currentVersion,
    latestVersion,
    releaseNotes,
    downloadUrl,
    isChecking,
    hasUpdate,
    autoCheckEnabled,
    checkForUpdates,
    openDownloadPage,
    setAutoCheck,
    loadFromStorage,
    compareVersions,
  }
})
