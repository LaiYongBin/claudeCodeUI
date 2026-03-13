import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import MessageBubble from './MessageBubble.vue'
import type { Message } from '../../types'

function createMessage(overrides: Partial<Message> = {}): Message {
  return {
    id: 'test-msg-1',
    role: 'user',
    content: [{ type: 'text', text: 'Hello, world!' }],
    timestamp: new Date('2024-01-15T10:30:00').getTime(),
    status: 'success',
    ...overrides,
  }
}

describe('MessageBubble', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('渲染用户消息：右对齐，user 类名', () => {
    const message = createMessage({ role: 'user' })
    const wrapper = mount(MessageBubble, { props: { message } })

    expect(wrapper.find('.message-bubble-wrapper--user').exists()).toBe(true)
    expect(wrapper.find('.message-bubble__content--user').exists()).toBe(true)
    expect(wrapper.find('.message-bubble__avatar--user').exists()).toBe(true)
  })

  it('渲染 AI 响应：左对齐，assistant 类名', () => {
    const message = createMessage({
      role: 'assistant',
      content: [{ type: 'text', text: '你好！我是 Claude。' }],
    })
    const wrapper = mount(MessageBubble, { props: { message } })

    expect(wrapper.find('.message-bubble-wrapper--assistant').exists()).toBe(true)
    expect(wrapper.find('.message-bubble__content--assistant').exists()).toBe(true)
    expect(wrapper.find('.message-bubble__avatar--assistant').exists()).toBe(true)
  })

  it('显示时间戳', () => {
    const timestamp = new Date('2024-01-15T10:30:00').getTime()
    const message = createMessage({ timestamp })
    const wrapper = mount(MessageBubble, { props: { message } })

    const meta = wrapper.find('.message-bubble__meta')
    expect(meta.exists()).toBe(true)
    expect(meta.text()).toContain(':')
  })

  it('错误状态：显示红色边框类名和错误文字', () => {
    const message = createMessage({
      status: 'error',
      error: '请求超时，请重试',
    })
    const wrapper = mount(MessageBubble, { props: { message } })

    expect(wrapper.find('.message-bubble__content--error').exists()).toBe(true)
    expect(wrapper.find('.message-bubble__error-text').exists()).toBe(true)
    expect(wrapper.find('.message-bubble__error-text').text()).toContain('请求超时，请重试')
  })

  it('错误状态：无错误文字时显示默认文字', () => {
    const message = createMessage({ status: 'error' })
    const wrapper = mount(MessageBubble, { props: { message } })

    expect(wrapper.find('.message-bubble__error-text').text()).toContain('发生错误，请重试')
  })

  it('streaming 状态：显示光标', () => {
    const message = createMessage({
      role: 'assistant',
      status: 'streaming',
      content: [{ type: 'text', text: '正在生成...' }],
    })
    const wrapper = mount(MessageBubble, { props: { message } })

    expect(wrapper.find('.streaming-cursor').exists()).toBe(true)
  })

  it('sending 状态：显示旋转图标', () => {
    const message = createMessage({ status: 'sending' })
    const wrapper = mount(MessageBubble, { props: { message } })

    expect(wrapper.find('.spin').exists()).toBe(true)
  })

  it('AI 最后一条消息显示重新生成按钮', () => {
    const message = createMessage({ role: 'assistant', status: 'success' })
    const wrapper = mount(MessageBubble, { props: { message, isLast: true } })

    const buttons = wrapper.findAll('.message-bubble__action-btn')
    const regenBtn = buttons.find((b) => b.text().includes('重新生成'))
    expect(regenBtn).toBeTruthy()
  })

  it('AI 非最后一条消息不显示重新生成按钮', () => {
    const message = createMessage({ role: 'assistant', status: 'success' })
    const wrapper = mount(MessageBubble, { props: { message, isLast: false } })

    const buttons = wrapper.findAll('.message-bubble__action-btn')
    const regenBtn = buttons.find((b) => b.text().includes('重新生成'))
    expect(regenBtn).toBeUndefined()
  })

  it('点击复制按钮触发复制', async () => {
    // Mock clipboard
    const writeTextMock = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextMock },
      writable: true,
    })

    const message = createMessage({ content: [{ type: 'text', text: '测试内容' }] })
    const wrapper = mount(MessageBubble, { props: { message } })

    const copyBtn = wrapper.findAll('.message-bubble__action-btn').find((b) => b.text().includes('复制'))
    await copyBtn?.trigger('click')

    expect(writeTextMock).toHaveBeenCalledWith('测试内容')
  })
})
