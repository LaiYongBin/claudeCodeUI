import { marked } from 'marked'
import hljs from 'highlight.js'

// 配置 marked 使用 highlight.js，并注册自定义代码块渲染器
marked.use({
  breaks: true,
  gfm: true,
  renderer: {
    code(code: string, lang: string | undefined) {
      const safeText = code ?? ''
      const language = (lang ?? '').trim()
      let highlighted: string
      try {
        highlighted =
          language && hljs.getLanguage(language)
            ? hljs.highlight(safeText, { language }).value
            : hljs.highlightAuto(safeText).value
      } catch {
        // highlight.js 在测试环境中可能失败，回退到转义文本
        highlighted = safeText.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      }
      return `<div class="code-block" data-lang="${language}">
    <div class="code-block__header">
      <span class="code-block__lang">${language || 'text'}</span>
      <button class="code-block__copy" onclick="(function(btn){var code=btn.closest('.code-block').querySelector('code');if(code){navigator.clipboard.writeText(code.innerText).then(function(){btn.textContent='已复制';setTimeout(function(){btn.textContent='复制'},1500)})}})(this)">复制</button>
    </div>
    <pre><code class="hljs language-${language}">${highlighted}</code></pre>
  </div>`
    },
  },
})

export function renderMarkdown(content: string): string {
  const html = marked(content) as string
  // 基础 XSS 防护：移除 <script> 标签
  return html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
}
