// 认证相关
export interface AuthState {
  isAuthenticated: boolean
  token?: string
  baseUrl?: string
  loginMethod: 'env' | 'oauth' | null
}

// 附件（统一定义，供 MessageInput、useRichInput、useClaudeCode 共用）
export interface Attachment {
  id: string
  type: 'image' | 'file'
  name: string
  data: string      // base64 for image, text content for file
  mimeType: string
  size: number
}

// 会话相关
export interface Session {
  id: string
  title: string
  workDir: string
  projectName: string
  messages: Message[]
  createdAt: number
  updatedAt: number
  /** 最后一次操作（切换/发消息）时间，用于排序 */
  lastActiveAt?: number
}

export interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: MessageContent[]
  timestamp: number
  status: 'sending' | 'streaming' | 'success' | 'error'
  error?: string
  /** 流式开始时间（用于计算耗时） */
  streamStartTime?: number
  /** 工具调用记录（用于"查看过程"） */
  toolCalls?: ToolCall[]
}

/** 单次工具调用记录 */
export interface ToolCall {
  id: string
  name: string
  input?: unknown
  result?: string
  isError?: boolean
  startTime: number
  endTime?: number
}

export type MessageContent =
  | TextContent
  | ImageContent
  | FileContent
  | ToolUseContent
  | ToolResultContent

export interface TextContent {
  type: 'text'
  text: string
}

export interface ImageContent {
  type: 'image'
  data: string // base64
  mimeType: string
}

export interface FileContent {
  type: 'file'
  name: string
  path?: string
  content?: string
}

export interface ToolUseContent {
  type: 'tool_use'
  id: string
  name: string
  input: unknown
}

export interface ToolResultContent {
  type: 'tool_result'
  toolUseId: string
  content: string
  isError?: boolean
}

// 命令确认相关
export interface CommandConfirmRequest {
  id: string
  sessionId: string
  command: string
  workDir: string
  risk: 'low' | 'medium' | 'high'
}

// 插件
export interface Plugin {
  id: string
  name: string
  version: string
  description: string
  enabled: boolean
  configurable: boolean
  config?: Record<string, unknown>
}

// 自定义命令
export interface CustomCommand {
  id: string
  name: string
  content: string
  description?: string
}

// 策略模板
export interface StrategyTemplate {
  id: string
  name: string
  description: string
  template: string
}

// 白名单
export interface WhitelistEntry {
  id: string
  pattern: string
  description?: string
  addedAt: number
}

// 更新信息
export interface UpdateInfo {
  currentVersion: string
  latestVersion: string
  releaseNotes: string
  downloadUrl: string
  hasUpdate: boolean
}

