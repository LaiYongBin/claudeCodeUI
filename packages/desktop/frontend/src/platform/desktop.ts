import type { Platform, PlatformFS, PlatformShell, PlatformDialog, FileEntry, StreamEvent, SendMessageOptions } from '@claude-code-ui/shared'

// Wails Go 绑定类型声明（由 Wails 自动生成）
declare global {
  interface Window {
    go: {
      platform: {
        FileService: {
          ReadFile(path: string): Promise<string>
          WriteFile(path: string, content: string): Promise<void>
          ListDir(path: string): Promise<FileEntry[]>
          Exists(path: string): Promise<boolean>
          DeleteFile(path: string): Promise<void>
          GetHomeDir(): Promise<string>
        }
      }
      claude: {
        Service: {
          SendMessage(sessionId: string, message: string, workDir: string): Promise<void>
          StopSession(sessionId: string): Promise<void>
        }
      }
    }
    runtime: {
      EventsOn(eventName: string, callback: (...args: unknown[]) => void): () => void
      EventsOff(...eventNames: string[]): void
    }
  }
}

// 桌面端文件系统适配：调用 Wails Go 绑定
const desktopFS: PlatformFS = {
  async readFile(path: string): Promise<string> {
    return window.go.platform.FileService.ReadFile(path)
  },

  async writeFile(path: string, content: string): Promise<void> {
    return window.go.platform.FileService.WriteFile(path, content)
  },

  async listDir(path: string): Promise<FileEntry[]> {
    return window.go.platform.FileService.ListDir(path)
  },

  async exists(path: string): Promise<boolean> {
    return window.go.platform.FileService.Exists(path)
  },

  async deleteFile(path: string): Promise<void> {
    return window.go.platform.FileService.DeleteFile(path)
  },

  async getHomeDir(): Promise<string> {
    return window.go.platform.FileService.GetHomeDir()
  },
}

// 桌面端 Shell 适配：监听 Wails 事件，调用 Go 绑定
const desktopShell: PlatformShell = {
  async sendMessage(
    sessionId: string,
    message: string,
    workDir: string,
    onEvent: (event: StreamEvent) => void,
    _options: SendMessageOptions,
  ): Promise<() => void> {
    const eventName = `claude:stream:${sessionId}`

    // 监听 Wails 事件流
    const unsubscribe = window.runtime.EventsOn(eventName, (...args: unknown[]) => {
      const event = args[0] as StreamEvent
      onEvent(event)
    })

    // 调用 Go 绑定发送消息（异步，不等待完成）
    window.go.claude.Service.SendMessage(sessionId, message, workDir).catch((err: Error) => {
      onEvent({ type: 'error', error: err.message })
    })

    // 返回停止函数
    return () => {
      window.runtime.EventsOff(eventName)
      if (typeof unsubscribe === 'function') {
        unsubscribe()
      }
    }
  },

  stopSession(sessionId: string): void {
    window.go.claude.Service.StopSession(sessionId).catch(() => {
      // 忽略停止错误
    })
    window.runtime.EventsOff(`claude:stream:${sessionId}`)
  },
}

// 桌面端对话框适配：使用 @wailsapp/runtime
const desktopDialog: PlatformDialog = {
  async showOpenFile(options?: { filters?: string[] }): Promise<string | null> {
    const { OpenFileDialog } = await import('@wailsapp/runtime')
    // OpenFileDialog 返回选中的文件路径字符串
    const result = await (OpenFileDialog as (opts?: unknown) => Promise<string>)({
      Filters: options?.filters?.map((ext) => ({ DisplayName: ext, Pattern: `*.${ext}` })),
    })
    return result || null
  },

  async showSaveFile(options?: { defaultName?: string }): Promise<string | null> {
    const { SaveFileDialog } = await import('@wailsapp/runtime')
    const result = await (SaveFileDialog as (opts?: unknown) => Promise<string>)({
      DefaultFilename: options?.defaultName,
    })
    return result || null
  },
}

export const desktopPlatform: Platform = {
  fs: desktopFS,
  shell: desktopShell,
  dialog: desktopDialog,
  isDesktop: true,
}
