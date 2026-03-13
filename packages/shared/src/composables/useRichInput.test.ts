import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useRichInput } from './useRichInput'

// jsdom 中 File.prototype.text 可能不可用，提供 polyfill
if (!File.prototype.text) {
  File.prototype.text = function () {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = reject
      reader.readAsText(this)
    })
  }
}

describe('useRichInput', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  // handlePaste
  it('handlePaste 处理图片粘贴', () => {
    const { handlePaste } = useRichInput()

    // Mock FileReader 让 readAsDataURL 同步触发 onload
    const mockResult = 'data:image/png;base64,abc123def'
    const mockReaderInstance = {
      readAsDataURL: vi.fn(function (this: { onload: ((e: ProgressEvent<FileReader>) => void) | null }) {
        if (this.onload) {
          this.onload({ target: { result: mockResult } } as unknown as ProgressEvent<FileReader>)
        }
      }),
      onload: null as ((e: ProgressEvent<FileReader>) => void) | null,
    }
    vi.spyOn(globalThis, 'FileReader').mockImplementation(
      () => mockReaderInstance as unknown as FileReader,
    )

    const mockFile = new File([''], 'paste.png', { type: 'image/png' })
    const mockItem = {
      type: 'image/png',
      getAsFile: () => mockFile,
    } as DataTransferItem

    const mockEvent = {
      clipboardData: { items: [mockItem] },
      preventDefault: vi.fn(),
    } as unknown as ClipboardEvent

    handlePaste(mockEvent)
    expect(mockEvent.preventDefault).toHaveBeenCalled()
  })

  it('handlePaste 忽略非图片粘贴', () => {
    const { attachments, handlePaste } = useRichInput()

    const mockItem = {
      type: 'text/plain',
      getAsFile: () => null,
    } as DataTransferItem

    const mockEvent = {
      clipboardData: { items: [mockItem] },
      preventDefault: vi.fn(),
    } as unknown as ClipboardEvent

    handlePaste(mockEvent)
    expect(mockEvent.preventDefault).not.toHaveBeenCalled()
    expect(attachments.value).toHaveLength(0)
  })

  it('handlePaste clipboardData 为空时无操作', () => {
    const { handlePaste } = useRichInput()
    const mockEvent = {
      clipboardData: null,
      preventDefault: vi.fn(),
    } as unknown as ClipboardEvent
    expect(() => handlePaste(mockEvent)).not.toThrow()
  })

  // handleFileUpload
  it('handleFileUpload 超过 10MB 的文件被跳过', async () => {
    const { attachments, handleFileUpload } = useRichInput()

    const bigFile = new File(['x'], 'big.bin', { type: 'application/octet-stream' })
    Object.defineProperty(bigFile, 'size', { value: 11 * 1024 * 1024 })

    const dt = {
      0: bigFile,
      length: 1,
      [Symbol.iterator]: [][Symbol.iterator],
    } as unknown as FileList

    await handleFileUpload(dt)
    expect(attachments.value).toHaveLength(0)
  })

  it('handleFileUpload 处理文本文件', async () => {
    const { attachments, handleFileUpload } = useRichInput()

    const textFile = new File(['hello world'], 'notes.txt', { type: 'text/plain' })
    // 覆盖 text() 方法，避免依赖 jsdom FileReader 实现
    vi.spyOn(textFile, 'text').mockResolvedValue('hello world')

    const fileList = {
      0: textFile,
      length: 1,
      [Symbol.iterator]: function* () { yield textFile },
    } as unknown as FileList

    await handleFileUpload(fileList)
    expect(attachments.value).toHaveLength(1)
    expect(attachments.value[0].type).toBe('file')
    expect(attachments.value[0].name).toBe('notes.txt')
    expect(attachments.value[0].data).toBe('hello world')
  })

  // removeAttachment
  it('removeAttachment 能正确移除附件', async () => {
    const { attachments, handleFileUpload, removeAttachment } = useRichInput()

    const file1 = new File(['content1'], 'file1.txt', { type: 'text/plain' })
    const file2 = new File(['content2'], 'file2.txt', { type: 'text/plain' })
    vi.spyOn(file1, 'text').mockResolvedValue('content1')
    vi.spyOn(file2, 'text').mockResolvedValue('content2')

    const fileList = {
      0: file1,
      1: file2,
      length: 2,
      [Symbol.iterator]: function* () { yield file1; yield file2 },
    } as unknown as FileList

    await handleFileUpload(fileList)
    expect(attachments.value).toHaveLength(2)

    const idToRemove = attachments.value[0].id
    removeAttachment(idToRemove)
    expect(attachments.value).toHaveLength(1)
    expect(attachments.value[0].name).toBe('file2.txt')
  })

  it('removeAttachment 对不存在的 id 无操作', async () => {
    const { attachments, handleFileUpload, removeAttachment } = useRichInput()
    const file = new File(['content'], 'file.txt', { type: 'text/plain' })
    vi.spyOn(file, 'text').mockResolvedValue('content')

    const fileList = {
      0: file,
      length: 1,
      [Symbol.iterator]: function* () { yield file },
    } as unknown as FileList

    await handleFileUpload(fileList)
    removeAttachment('nonexistent-id')
    expect(attachments.value).toHaveLength(1)
  })

  // detectUrls
  it('detectUrls 能正确提取 URL', () => {
    const { detectUrls } = useRichInput()
    const text = '请参考 https://example.com 和 http://foo.bar/path?q=1 这两个链接'
    const urls = detectUrls(text)
    expect(urls).toHaveLength(2)
    expect(urls[0]).toBe('https://example.com')
    expect(urls[1]).toBe('http://foo.bar/path?q=1')
  })

  it('detectUrls 文本无 URL 时返回空数组', () => {
    const { detectUrls } = useRichInput()
    expect(detectUrls('没有链接的文本')).toEqual([])
  })

  it('detectUrls 忽略非 http/https 链接', () => {
    const { detectUrls } = useRichInput()
    expect(detectUrls('ftp://example.com')).toEqual([])
  })
})
