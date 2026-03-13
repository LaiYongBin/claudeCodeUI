// 平台接口定义

export interface FileEntry {
  name: string
  path: string
  isDir: boolean
  size: number
  modified: number
}

export interface StreamEvent {
  type: string
  content?: unknown
  error?: string
}

export interface PlatformFS {
  readFile(path: string): Promise<string>
  writeFile(path: string, content: string): Promise<void>
  listDir(path: string): Promise<FileEntry[]>
  exists(path: string): Promise<boolean>
  deleteFile(path: string): Promise<void>
  getHomeDir(): Promise<string>
}

export interface SendMessageOptions {
  /** true = 使用 --resume 续写已有会话；false = 使用 --session-id 创建新会话 */
  resume: boolean
}

export interface PlatformShell {
  // 发送消息给 Claude Code，通过回调接收流式响应
  sendMessage(
    sessionId: string,
    message: string,
    workDir: string,
    onEvent: (event: StreamEvent) => void,
    options: SendMessageOptions,
  ): Promise<() => void>
  stopSession(sessionId: string): void
}

export interface PlatformDialog {
  showOpenFile(options?: { filters?: string[] }): Promise<string | null>
  showSaveFile(options?: { defaultName?: string }): Promise<string | null>
}

export interface Platform {
  fs: PlatformFS
  shell: PlatformShell
  dialog: PlatformDialog
  isDesktop: boolean
}

// 全局平台实例
let _platform: Platform | null = null

export function setPlatform(platform: Platform): void {
  _platform = platform
}

export function getPlatform(): Platform {
  if (!_platform) throw new Error('Platform not initialized. Call setPlatform() first.')
  return _platform
}
