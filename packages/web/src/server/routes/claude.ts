import { Router } from 'express'
import { spawn } from 'child_process'
import type { ChildProcess } from 'child_process'

export const claudeRouter = Router()

// 存储活跃的 Claude 进程
const activeSessions = new Map<string, ChildProcess>()

// 待处理的消息队列（在 SSE 连接建立前）
const pendingMessages = new Map<string, { message: string; workDir: string; resume: boolean }>()

// 启动 Claude 会话（POST 请求先存储消息）
claudeRouter.post('/:sessionId/start', (req, res) => {
  const { sessionId } = req.params
  const { message, workDir, resume } = req.body as { message: string; workDir: string; resume?: boolean }

  if (!message || !workDir) {
    res.status(400).json({ error: 'message and workDir are required' })
    return
  }

  pendingMessages.set(sessionId, { message, workDir, resume: resume ?? false })
  res.json({ success: true })
})

// SSE 流式响应端点
claudeRouter.get('/:sessionId', (req, res) => {
  const { sessionId } = req.params

  // 获取待处理消息（优先从 pending，否则从 query）
  const pending = pendingMessages.get(sessionId)
  const message = (pending?.message ?? req.query.message) as string
  const workDir = (pending?.workDir ?? req.query.workDir) as string
  const resume = pending?.resume ?? false
  pendingMessages.delete(sessionId)

  if (!message || !workDir) {
    res.status(400).json({ error: 'message and workDir are required' })
    return
  }

  // 设置 SSE 响应头
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.flushHeaders()

  const sendEvent = (event: Record<string, unknown>) => {
    res.write(`data: ${JSON.stringify(event)}\n\n`)
  }

  // 停止已有的同 sessionId 进程
  const existing = activeSessions.get(sessionId)
  if (existing) {
    existing.kill('SIGTERM')
    activeSessions.delete(sessionId)
  }

  // spawn claude 子进程（去掉 CLAUDECODE 以允许嵌套调用）
  const { CLAUDECODE: _cc, ...childEnv } = process.env
  // resume=true: --resume <sessionId> 续写已有会话
  // resume=false: --session-id <sessionId> 创建/绑定指定 UUID 的新会话
  const sessionFlag = resume ? ['--resume', sessionId] : ['--session-id', sessionId]
  const claudeProcess = spawn(
    'claude',
    ['--print', '--verbose', '--output-format', 'stream-json', '--dangerously-skip-permissions', ...sessionFlag, message],
    {
      cwd: workDir,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: childEnv,
    },
  )

  activeSessions.set(sessionId, claudeProcess)

  // 处理标准输出 - 将 Claude Code CLI stream-json 格式转换为 UI 事件
  claudeProcess.stdout?.on('data', (data: Buffer) => {
    const lines = data.toString().split('\n').filter(Boolean)
    for (const line of lines) {
      try {
        const parsed = JSON.parse(line) as Record<string, unknown>

        if (parsed.type === 'assistant') {
          // 提取 assistant 消息中的内容
          const msg = parsed.message as { content?: unknown }
          const contents = Array.isArray(msg?.content) ? msg.content : []
          for (const item of contents) {
            const c = item as Record<string, unknown>
            if (c.type === 'text' && typeof c.text === 'string' && c.text) {
              sendEvent({ type: 'text', content: c.text })
            } else if (c.type === 'tool_use') {
              sendEvent({ type: 'tool_use', content: { name: c.name, input: c.input } })
            }
          }
        } else if (parsed.type === 'tool') {
          // 工具执行结果
          sendEvent({ type: 'tool_result', content: { output: parsed.content, isError: parsed.is_error } })
        } else if (parsed.type === 'error') {
          const errMsg = typeof parsed.error === 'string' ? parsed.error
            : typeof parsed.message === 'string' ? parsed.message
            : JSON.stringify(parsed)
          sendEvent({ type: 'error', error: errMsg })
        }
        // 忽略: system, user, result (done 由 process close 处理)
      } catch {
        // 忽略非 JSON 行
      }
    }
  })

  // 处理标准错误（只转发真正的错误信息，忽略进度日志）
  let stderrBuf = ''
  claudeProcess.stderr?.on('data', (data: Buffer) => {
    stderrBuf += data.toString()
  })

  // 进程结束
  claudeProcess.on('close', (code) => {
    activeSessions.delete(sessionId)
    // 非零退出码且有 stderr 信息时发送错误
    if (code !== 0 && stderrBuf.trim()) {
      sendEvent({ type: 'error', error: stderrBuf.trim() })
    }
    sendEvent({ type: 'done', content: { exitCode: code } })
    res.end()
  })

  claudeProcess.on('error', (err) => {
    activeSessions.delete(sessionId)
    sendEvent({ type: 'error', error: err.message })
    sendEvent({ type: 'done', content: { exitCode: -1 } })
    res.end()
  })

  // 客户端断开连接时清理
  req.on('close', () => {
    claudeProcess.kill('SIGTERM')
    activeSessions.delete(sessionId)
  })
})

// 停止会话
claudeRouter.post('/:sessionId/stop', (req, res) => {
  const { sessionId } = req.params
  const process = activeSessions.get(sessionId)
  if (process) {
    process.kill('SIGTERM')
    activeSessions.delete(sessionId)
  }
  res.json({ success: true })
})
