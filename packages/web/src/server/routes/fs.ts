import { Router } from 'express'
import fs from 'fs/promises'
import path from 'path'
import os from 'os'
import { readSessions, createSession } from './sessions-handler'

export const fsRouter = Router()

// 获取 Claude Code 历史会话列表
fsRouter.get('/sessions', async (_req, res) => {
  try {
    const sessions = await readSessions()
    res.json(sessions)
  } catch (err) {
    const error = err as Error
    res.status(500).json({ error: error.message })
  }
})

// 创建新会话（返回占位符，实际由 claude CLI 创建）
fsRouter.post('/sessions', (req, res) => {
  const { workDir } = req.body as { workDir?: string }
  if (!workDir) {
    res.status(400).json({ error: 'workDir is required' })
    return
  }
  const session = createSession(workDir)
  res.json(session)
})

// 读取文件
fsRouter.get('/read', async (req, res) => {
  const filePath = req.query.path as string
  if (!filePath) {
    res.status(400).json({ error: 'path is required' })
    return
  }
  try {
    const content = await fs.readFile(filePath, 'utf-8')
    res.json({ content })
  } catch (err) {
    const error = err as NodeJS.ErrnoException
    res.status(500).json({ error: error.message })
  }
})

// 写入文件
fsRouter.post('/write', async (req, res) => {
  const { path: filePath, content } = req.body as { path: string; content: string }
  if (!filePath || content === undefined) {
    res.status(400).json({ error: 'path and content are required' })
    return
  }
  try {
    // 确保父目录存在
    await fs.mkdir(path.dirname(filePath), { recursive: true })
    await fs.writeFile(filePath, content, 'utf-8')
    res.json({ success: true })
  } catch (err) {
    const error = err as NodeJS.ErrnoException
    res.status(500).json({ error: error.message })
  }
})

// 列出目录
fsRouter.get('/list', async (req, res) => {
  const dirPath = req.query.path as string
  if (!dirPath) {
    res.status(400).json({ error: 'path is required' })
    return
  }
  try {
    const items = await fs.readdir(dirPath, { withFileTypes: true })
    const entries = await Promise.all(
      items.map(async (item) => {
        const fullPath = path.join(dirPath, item.name)
        let size = 0
        let modified = 0
        try {
          const stat = await fs.stat(fullPath)
          size = stat.size
          modified = stat.mtimeMs
        } catch {
          // 忽略 stat 失败
        }
        return {
          name: item.name,
          path: fullPath,
          isDir: item.isDirectory(),
          size,
          modified,
        }
      }),
    )
    res.json({ entries })
  } catch (err) {
    const error = err as NodeJS.ErrnoException
    res.status(500).json({ error: error.message })
  }
})

// 检查文件是否存在
fsRouter.get('/exists', async (req, res) => {
  const filePath = req.query.path as string
  if (!filePath) {
    res.status(400).json({ error: 'path is required' })
    return
  }
  try {
    await fs.access(filePath)
    res.json({ exists: true })
  } catch {
    res.json({ exists: false })
  }
})

// 删除文件
fsRouter.delete('/delete', async (req, res) => {
  const { path: filePath } = req.body as { path: string }
  if (!filePath) {
    res.status(400).json({ error: 'path is required' })
    return
  }
  try {
    await fs.unlink(filePath)
    res.json({ success: true })
  } catch (err) {
    const error = err as NodeJS.ErrnoException
    res.status(500).json({ error: error.message })
  }
})

// 获取 home 目录
fsRouter.get('/home', (_req, res) => {
  res.json({ home: os.homedir() })
})
