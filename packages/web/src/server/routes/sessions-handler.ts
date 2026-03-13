import fs from 'fs/promises'
import path from 'path'
import os from 'os'
import { randomUUID } from 'crypto'

export interface SessionInfo {
  id: string
  workDir: string
  projectName: string
  title: string
  updatedAt: number
  createdAt: number
  messageCount: number
}

/**
 * 从 JSONL 行中提取用户消息文本
 */
function extractUserText(line: Record<string, unknown>): string | null {
  try {
    const msg = line.message as { role?: string; content?: unknown }
    if (!msg || msg.role !== 'user') return null

    const content = msg.content
    if (typeof content === 'string') {
      return content.trim() || null
    }
    if (Array.isArray(content)) {
      for (const part of content) {
        const p = part as { type?: string; text?: string }
        if (p.type === 'text' && typeof p.text === 'string' && p.text.trim()) {
          return p.text.trim()
        }
      }
    }
  } catch {
    // 忽略解析失败
  }
  return null
}

/**
 * 解析单个 JSONL 文件，返回会话信息
 */
async function parseJsonlFile(filePath: string): Promise<SessionInfo | null> {
  try {
    const content = await fs.readFile(filePath, 'utf-8')
    const lines = content.split('\n').filter((l) => l.trim())

    // 只读取前 50 行以提升性能
    const linesToProcess = lines.slice(0, 50)

    let sessionId: string | null = null
    let cwd: string | null = null
    let title: string | null = null
    let createdAt: number | null = null
    let updatedAt: number | null = null
    let messageCount = 0

    for (const raw of linesToProcess) {
      let obj: Record<string, unknown>
      try {
        obj = JSON.parse(raw) as Record<string, unknown>
      } catch {
        continue
      }

      // 跳过 meta 行
      if (obj.isMeta === true) continue

      // 提取公共字段
      if (!sessionId && typeof obj.sessionId === 'string') {
        sessionId = obj.sessionId
      }
      if (!cwd && typeof obj.cwd === 'string') {
        cwd = obj.cwd
      }

      // 解析时间戳
      if (typeof obj.timestamp === 'string') {
        const ts = new Date(obj.timestamp).getTime()
        if (!isNaN(ts)) {
          if (createdAt === null) createdAt = ts
          if (updatedAt === null || ts > updatedAt) updatedAt = ts
        }
      }

      // 提取用户消息
      if (obj.type === 'user') {
        const text = extractUserText(obj)
        if (text) {
          messageCount++
          if (!title) {
            // 截断到50字符
            title = text.length > 50 ? text.slice(0, 50) : text
          }
        }
      }
    }

    if (!sessionId || !cwd) return null

    // 如果没有从内容中读取到时间戳，使用文件修改时间
    let fileMtime = 0
    try {
      const stat = await fs.stat(filePath)
      fileMtime = stat.mtimeMs
    } catch {
      // 忽略
    }

    return {
      id: sessionId,
      workDir: cwd,
      projectName: path.basename(cwd),
      title: title ?? '（无标题）',
      updatedAt: updatedAt ?? fileMtime,
      createdAt: createdAt ?? fileMtime,
      messageCount,
    }
  } catch {
    return null
  }
}

/**
 * 读取所有 Claude Code 历史会话
 */
export async function readSessions(): Promise<SessionInfo[]> {
  const claudeProjectsDir = path.join(os.homedir(), '.claude', 'projects')

  let projectDirs: string[]
  try {
    const entries = await fs.readdir(claudeProjectsDir, { withFileTypes: true })
    projectDirs = entries
      .filter((e) => e.isDirectory())
      .map((e) => path.join(claudeProjectsDir, e.name))
  } catch {
    // 目录不存在或无法读取
    return []
  }

  const results: SessionInfo[] = []
  const seenIds = new Set<string>()

  for (const projectDir of projectDirs) {
    let jsonlFiles: string[]
    try {
      const entries = await fs.readdir(projectDir, { withFileTypes: true })
      jsonlFiles = entries
        .filter((e) => !e.isDirectory() && e.name.endsWith('.jsonl'))
        .map((e) => path.join(projectDir, e.name))
    } catch {
      continue
    }

    for (const filePath of jsonlFiles) {
      try {
        const session = await parseJsonlFile(filePath)
        if (session && !seenIds.has(session.id)) {
          seenIds.add(session.id)
          results.push(session)
        }
      } catch {
        // 跳过读取失败的文件
      }
    }
  }

  // 按 updatedAt 降序排列，最多返回 50 条
  results.sort((a, b) => b.updatedAt - a.updatedAt)
  return results.slice(0, 50)
}

/**
 * 创建一个新会话占位符（实际会话由 claude CLI 创建）
 */
export function createSession(workDir: string): Pick<SessionInfo, 'id' | 'workDir' | 'projectName'> {
  return {
    id: randomUUID(),
    workDir,
    projectName: path.basename(workDir),
  }
}

// 消息内容类型（与 shared/types 保持一致）
export interface MessageContent {
  type: string
  [key: string]: unknown
}

export interface HistoryMessage {
  id: string
  role: 'user' | 'assistant'
  content: MessageContent[]
  timestamp: number
  status: 'success'
}

/**
 * 从 JSONL 对象中提取消息内容数组
 */
function extractMessageContent(line: Record<string, unknown>): MessageContent[] | null {
  try {
    const msg = line.message as { role?: string; content?: unknown }
    if (!msg) return null

    const { content } = msg
    if (typeof content === 'string' && content.trim()) {
      return [{ type: 'text', text: content.trim() }]
    }
    if (Array.isArray(content) && content.length > 0) {
      const items: MessageContent[] = []
      for (const part of content) {
        const p = part as Record<string, unknown>
        if (!p || typeof p.type !== 'string') continue
        if (p.type === 'text' && typeof p.text === 'string') {
          items.push({ type: 'text', text: p.text })
        } else if (p.type === 'tool_use') {
          items.push({ type: 'tool_use', id: p.id ?? '', name: p.name ?? '', input: p.input })
        } else if (p.type === 'tool_result') {
          const resultContent = Array.isArray(p.content)
            ? (p.content as Array<{ type?: string; text?: string }>)
                .filter((c) => c.type === 'text')
                .map((c) => c.text ?? '')
                .join('')
            : String(p.content ?? '')
          items.push({ type: 'tool_result', toolUseId: p.tool_use_id ?? '', content: resultContent })
        }
      }
      return items.length > 0 ? items : null
    }
  } catch {
    // 忽略解析失败
  }
  return null
}

/**
 * 读取指定 sessionId 的历史消息
 */
export async function readSessionMessages(sessionId: string): Promise<HistoryMessage[]> {
  const claudeProjectsDir = path.join(os.homedir(), '.claude', 'projects')

  let projectDirs: string[]
  try {
    const entries = await fs.readdir(claudeProjectsDir, { withFileTypes: true })
    projectDirs = entries
      .filter((e) => e.isDirectory())
      .map((e) => path.join(claudeProjectsDir, e.name))
  } catch {
    return []
  }

  for (const projectDir of projectDirs) {
    let jsonlFiles: string[]
    try {
      const entries = await fs.readdir(projectDir, { withFileTypes: true })
      jsonlFiles = entries
        .filter((e) => !e.isDirectory() && e.name.endsWith('.jsonl'))
        .map((e) => path.join(projectDir, e.name))
    } catch {
      continue
    }

    for (const filePath of jsonlFiles) {
      try {
        const content = await fs.readFile(filePath, 'utf-8')
        const lines = content.split('\n').filter((l) => l.trim())

        // 检查文件是否包含目标 sessionId（快速判断）
        const hasSession = lines.some((raw) => {
          try {
            const obj = JSON.parse(raw) as Record<string, unknown>
            return obj.sessionId === sessionId
          } catch {
            return false
          }
        })

        if (!hasSession) continue

        // 解析所有消息
        const messages: HistoryMessage[] = []
        for (const raw of lines) {
          let obj: Record<string, unknown>
          try {
            obj = JSON.parse(raw) as Record<string, unknown>
          } catch {
            continue
          }

          if (obj.isMeta === true) continue
          if (obj.sessionId !== sessionId) continue
          if (obj.type !== 'user' && obj.type !== 'assistant') continue

          const role = obj.type as 'user' | 'assistant'
          const msgContent = extractMessageContent(obj)
          if (!msgContent) continue

          const ts = typeof obj.timestamp === 'string'
            ? new Date(obj.timestamp).getTime()
            : Date.now()

          messages.push({
            id: randomUUID(),
            role,
            content: msgContent,
            timestamp: isNaN(ts) ? Date.now() : ts,
            status: 'success',
          })
        }

        if (messages.length > 0) return messages
      } catch {
        continue
      }
    }
  }

  return []
}
