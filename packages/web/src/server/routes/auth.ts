import { Router } from 'express'
import { execSync } from 'child_process'

export const authRouter = Router()

// 检测环境变量认证（ANTHROPIC_API_KEY）
authRouter.get('/env-check', (_req, res) => {
  const apiKey = process.env.ANTHROPIC_API_KEY
  const baseUrl = process.env.ANTHROPIC_BASE_URL ?? 'https://api.anthropic.com'

  if (apiKey) {
    res.json({ authenticated: true, method: 'env', baseUrl })
  } else {
    res.json({ authenticated: false })
  }
})

// 触发 claude 命令行 OAuth 登录
authRouter.post('/oauth', (_req, res) => {
  try {
    // 检测 claude CLI 是否存在
    execSync('which claude', { stdio: 'pipe' })
    res.json({ authenticated: true, method: 'oauth' })
  } catch {
    res.status(500).json({ error: 'claude CLI not found. Please install Claude Code first.' })
  }
})

// 注销
authRouter.post('/logout', (_req, res) => {
  res.json({ success: true })
})
