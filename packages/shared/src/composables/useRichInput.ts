import { ref } from 'vue'
import type { Attachment } from '../types'

export type { Attachment }

export function useRichInput() {
  const attachments = ref<Attachment[]>([])

  function handlePaste(event: ClipboardEvent): void {
    const items = event.clipboardData?.items
    if (!items) return
    for (const item of Array.from(items)) {
      if (item.type.startsWith('image/')) {
        event.preventDefault()
        const blob = item.getAsFile()
        if (blob) readImageFile(blob)
      }
    }
  }

  function readImageFile(file: File): void {
    const reader = new FileReader()
    reader.onload = (e) => {
      const data = e.target?.result as string
      attachments.value.push({
        id: generateId(),
        type: 'image',
        name: file.name || 'image.png',
        data: data.split(',')[1], // 去除 base64 前缀
        mimeType: file.type,
        size: file.size,
      })
    }
    reader.readAsDataURL(file)
  }

  async function handleFileUpload(files: FileList): Promise<void> {
    for (const file of Array.from(files)) {
      if (file.size > 10 * 1024 * 1024) {
        // 超过 10MB，跳过
        continue
      }
      if (file.type.startsWith('image/')) {
        readImageFile(file)
      } else {
        // 文本/代码文件
        const content = await file.text()
        attachments.value.push({
          id: generateId(),
          type: 'file',
          name: file.name,
          data: content,
          mimeType: file.type,
          size: file.size,
        })
      }
    }
  }

  function removeAttachment(id: string): void {
    attachments.value = attachments.value.filter(a => a.id !== id)
  }

  function clearAttachments(): void {
    attachments.value = []
  }

  function detectUrls(text: string): string[] {
    const urlRegex = /https?:\/\/[^\s<>"{}|\\^\[\]`]+/g
    return text.match(urlRegex) ?? []
  }

  function generateId(): string {
    return `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  }

  return { attachments, handlePaste, handleFileUpload, removeAttachment, clearAttachments, detectUrls }
}
