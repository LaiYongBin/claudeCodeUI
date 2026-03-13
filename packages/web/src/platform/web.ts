import type { Platform, PlatformFS, PlatformShell, PlatformDialog, FileEntry, StreamEvent, SendMessageOptions } from '@claude-code-ui/shared'

const BASE_URL = ''

// Web 端文件系统适配：通过 fetch 调用 /api/fs/... REST API
const webFS: PlatformFS = {
  async readFile(path: string): Promise<string> {
    const res = await fetch(`${BASE_URL}/api/fs/read?path=${encodeURIComponent(path)}`)
    if (!res.ok) throw new Error(`readFile failed: ${res.statusText}`)
    const data = await res.json()
    return data.content as string
  },

  async writeFile(path: string, content: string): Promise<void> {
    const res = await fetch(`${BASE_URL}/api/fs/write`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path, content }),
    })
    if (!res.ok) throw new Error(`writeFile failed: ${res.statusText}`)
  },

  async listDir(path: string): Promise<FileEntry[]> {
    const res = await fetch(`${BASE_URL}/api/fs/list?path=${encodeURIComponent(path)}`)
    if (!res.ok) throw new Error(`listDir failed: ${res.statusText}`)
    const data = await res.json()
    return data.entries as FileEntry[]
  },

  async exists(path: string): Promise<boolean> {
    const res = await fetch(`${BASE_URL}/api/fs/exists?path=${encodeURIComponent(path)}`)
    if (!res.ok) throw new Error(`exists failed: ${res.statusText}`)
    const data = await res.json()
    return data.exists as boolean
  },

  async deleteFile(path: string): Promise<void> {
    const res = await fetch(`${BASE_URL}/api/fs/delete`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path }),
    })
    if (!res.ok) throw new Error(`deleteFile failed: ${res.statusText}`)
  },

  async getHomeDir(): Promise<string> {
    const res = await fetch(`${BASE_URL}/api/fs/home`)
    if (!res.ok) throw new Error(`getHomeDir failed: ${res.statusText}`)
    const data = await res.json()
    return data.home as string
  },
}

// Web 端 Shell 适配：通过 EventSource (SSE) 连接 /sse/claude/:sessionId
const webShell: PlatformShell = {
  async sendMessage(
    sessionId: string,
    message: string,
    workDir: string,
    onEvent: (event: StreamEvent) => void,
    options: SendMessageOptions,
  ): Promise<() => void> {
    // 先发送消息初始化
    const initRes = await fetch(`${BASE_URL}/sse/claude/${sessionId}/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, workDir, resume: options.resume }),
    })
    if (!initRes.ok) throw new Error(`sendMessage init failed: ${initRes.statusText}`)

    // 建立 SSE 连接接收流式响应
    const url = `${BASE_URL}/sse/claude/${sessionId}`
    const eventSource = new EventSource(url)

    // 收到 done 后不再把连接关闭当作错误
    let completed = false

    eventSource.onmessage = (e) => {
      try {
        const event = JSON.parse(e.data) as StreamEvent
        if (event.type === 'done' || event.type === 'end') {
          completed = true
          onEvent(event)
          eventSource.close()
        } else {
          onEvent(event)
        }
      } catch {
        onEvent({ type: 'raw', content: e.data })
      }
    }

    eventSource.onerror = () => {
      if (!completed) {
        onEvent({ type: 'error', error: 'SSE connection error' })
      }
      eventSource.close()
    }

    // 返回停止函数
    return () => {
      completed = true
      eventSource.close()
    }
  },

  stopSession(sessionId: string): void {
    fetch(`${BASE_URL}/sse/claude/${sessionId}/stop`, { method: 'POST' }).catch(() => {
      // 忽略停止请求的错误
    })
  },
}

// Web 端对话框适配：使用浏览器原生 API
const webDialog: PlatformDialog = {
  async showOpenFile(options?: { filters?: string[] }): Promise<string | null> {
    return new Promise((resolve) => {
      const input = document.createElement('input')
      input.type = 'file'

      if (options?.filters && options.filters.length > 0) {
        input.accept = options.filters.join(',')
      }

      input.onchange = () => {
        const file = input.files?.[0]
        if (file) {
          // Web 端返回文件名（无法获取真实路径）
          resolve(file.name)
        } else {
          resolve(null)
        }
      }

      input.oncancel = () => resolve(null)

      // 触发文件选择
      input.click()
    })
  },

  async showSaveFile(options?: { defaultName?: string }): Promise<string | null> {
    try {
      // 使用 File System Access API
      const fileHandle = await (window as Window & typeof globalThis & {
        showSaveFilePicker?: (options?: unknown) => Promise<FileSystemFileHandle>
      }).showSaveFilePicker?.({
        suggestedName: options?.defaultName,
      })
      if (!fileHandle) return null
      return fileHandle.name
    } catch {
      // 用户取消或 API 不支持
      return null
    }
  },
}

export const webPlatform: Platform = {
  fs: webFS,
  shell: webShell,
  dialog: webDialog,
  isDesktop: false,
}
