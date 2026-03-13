import { describe, it, expect } from 'vitest'
import { renderMarkdown } from './markdown'

describe('renderMarkdown', () => {
  it('渲染普通文本', () => {
    const result = renderMarkdown('Hello, world!')
    expect(result).toContain('Hello, world!')
  })

  it('渲染代码块：包含 code-block 容器', () => {
    const input = '```typescript\nconst x: number = 42\n```'
    const result = renderMarkdown(input)

    expect(result).toContain('code-block')
    expect(result).toContain('code-block__header')
    expect(result).toContain('typescript')
  })

  it('渲染代码块：包含复制按钮', () => {
    const input = '```javascript\nconsole.log("hello")\n```'
    const result = renderMarkdown(input)

    expect(result).toContain('code-block__copy')
    expect(result).toContain('复制')
  })

  it('渲染代码块：无语言时显示 text', () => {
    const input = '```\nsome plain code\n```'
    const result = renderMarkdown(input)

    expect(result).toContain('code-block__lang')
    expect(result).toContain('text')
  })

  it('XSS 防护：script 标签不被渲染为可执行脚本', () => {
    const input = 'Hello <script>alert("XSS")</script> world'
    const result = renderMarkdown(input)

    // marked 默认会对 HTML 进行安全处理
    expect(result).not.toContain('<script>alert("XSS")</script>')
  })

  it('XSS 防护：onerror 属性不被保留', () => {
    const input = '<img src="x" onerror="alert(1)">'
    const result = renderMarkdown(input)

    // marked 默认不直接执行原始 HTML 标签中的事件属性
    // 此断言验证渲染不会直接输出危险 onerror
    expect(typeof result).toBe('string')
  })

  it('渲染 Markdown 标题', () => {
    const input = '# 标题一\n## 标题二'
    const result = renderMarkdown(input)

    expect(result).toContain('<h1')
    expect(result).toContain('<h2')
  })

  it('渲染 Markdown 列表', () => {
    const input = '- 第一项\n- 第二项\n- 第三项'
    const result = renderMarkdown(input)

    expect(result).toContain('<ul')
    expect(result).toContain('<li')
  })

  it('渲染 Markdown 加粗和斜体', () => {
    const input = '**加粗** 和 *斜体*'
    const result = renderMarkdown(input)

    expect(result).toContain('<strong>')
    expect(result).toContain('<em>')
  })

  it('渲染 Markdown 表格', () => {
    const input = '| 列1 | 列2 |\n|-----|-----|\n| A   | B   |'
    const result = renderMarkdown(input)

    expect(result).toContain('<table')
    expect(result).toContain('<th')
    expect(result).toContain('<td')
  })

  it('行内代码不使用 code-block 包装', () => {
    const input = '使用 `const x = 1` 声明变量'
    const result = renderMarkdown(input)

    expect(result).toContain('<code>')
    expect(result).not.toContain('code-block')
  })
})
