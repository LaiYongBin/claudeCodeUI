import express from 'express'
import cors from 'cors'
import fs from 'fs/promises'
import path from 'path'
import os from 'os'
import { fsRouter } from './routes/fs'
import { claudeRouter } from './routes/claude'
import { authRouter } from './routes/auth'
import { readSessions, createSession, readSessionMessages } from './routes/sessions-handler'

const app = express()
const PORT = process.env.PORT ?? 3000

app.use(cors())
app.use(express.json())

// 认证路由
app.use('/api/auth', authRouter)

// 文件系统路由
app.use('/api/fs', fsRouter)

// 会话路由 - 读取 Claude Code 历史
app.get('/api/sessions', async (_req, res) => {
  try {
    const sessions = await readSessions()
    res.json(sessions)
  } catch (err) {
    const error = err as Error
    res.status(500).json({ error: error.message })
  }
})

app.post('/api/sessions', (req, res) => {
  const { workDir } = req.body as { workDir?: string }
  if (!workDir) {
    res.status(400).json({ error: 'workDir is required' })
    return
  }
  const session = createSession(workDir)
  res.json(session)
})

// 读取指定会话的历史消息
app.get('/api/sessions/:sessionId/messages', async (req, res) => {
  try {
    const { sessionId } = req.params
    const messages = await readSessionMessages(sessionId)
    res.json(messages)
  } catch (err) {
    const error = err as Error
    res.status(500).json({ error: error.message })
  }
})

// Claude SSE 路由
app.use('/sse/claude', claudeRouter)

// 插件列表
app.get('/api/plugins', async (_req, res) => {
  try {
    const claudeDir = path.join(os.homedir(), '.claude')
    const installedPath = path.join(claudeDir, 'plugins', 'installed_plugins.json')
    const settingsPath = path.join(claudeDir, 'settings.json')

    let installedPlugins: Record<string, unknown[]> = {}
    let enabledPlugins: Record<string, boolean> = {}

    try {
      const raw = await fs.readFile(installedPath, 'utf-8')
      const parsed = JSON.parse(raw) as { plugins?: Record<string, unknown[]> }
      installedPlugins = parsed.plugins ?? {}
    } catch { /* 文件不存在或解析失败 */ }

    try {
      const raw = await fs.readFile(settingsPath, 'utf-8')
      const parsed = JSON.parse(raw) as { enabledPlugins?: Record<string, boolean> }
      enabledPlugins = parsed.enabledPlugins ?? {}
    } catch { /* 文件不存在或解析失败 */ }

    const plugins = Object.entries(installedPlugins).map(([pluginId, installs]) => {
      const latest = (installs as Array<{ version?: string; installPath?: string; installedAt?: string }>)
        .sort((a, b) => new Date(b.installedAt ?? 0).getTime() - new Date(a.installedAt ?? 0).getTime())[0] ?? {}
      const [name] = pluginId.split('@')
      return {
        id: pluginId,
        name: name ?? pluginId,
        version: latest.version ?? 'unknown',
        description: '',
        enabled: enabledPlugins[pluginId] ?? false,
        configurable: false,
        config: {},
      }
    })

    res.json(plugins)
  } catch (err) {
    const error = err as Error
    res.status(500).json({ error: error.message })
  }
})

app.listen(PORT, () => {
  console.log(`Claude Code UI server running on http://localhost:${PORT}`)
})

export default app
