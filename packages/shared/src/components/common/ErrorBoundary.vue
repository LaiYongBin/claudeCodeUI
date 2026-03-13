<script lang="ts">
import { defineComponent, h, ref } from 'vue'

export default defineComponent({
  name: 'ErrorBoundary',
  props: {
    fallback: {
      type: String,
      default: '',
    },
  },
  setup(props, { slots }) {
    const hasError = ref(false)
    const errorMessage = ref('')
    const errorStack = ref('')

    function resetError() {
      hasError.value = false
      errorMessage.value = ''
      errorStack.value = ''
    }

    return () => {
      if (hasError.value) {
        return h('div', { class: 'error-boundary' }, [
          h('div', { class: 'error-boundary__icon' }, '⚠'),
          h('h3', { class: 'error-boundary__title' }, '出现了一些问题'),
          h(
            'p',
            { class: 'error-boundary__message' },
            props.fallback || errorMessage.value || '应用遇到了意外错误，请尝试刷新页面。',
          ),
          errorStack.value
            ? h('details', { class: 'error-boundary__details' }, [
                h('summary', null, '错误详情'),
                h('pre', { class: 'error-boundary__stack' }, errorStack.value),
              ])
            : null,
          h(
            'button',
            {
              class: 'error-boundary__retry',
              onClick: resetError,
            },
            '重试',
          ),
        ])
      }

      return slots.default?.()
    }
  },
  errorCaptured(err: unknown, _instance, info: string) {
    const self = this as unknown as {
      hasError: { value: boolean }
      errorMessage: { value: string }
      errorStack: { value: string }
    }
    self.hasError.value = true
    if (err instanceof Error) {
      self.errorMessage.value = err.message
      self.errorStack.value = `${err.stack ?? ''}\n\nComponent: ${info}`
    } else {
      self.errorMessage.value = String(err)
      self.errorStack.value = `Component: ${info}`
    }
    return false
  },
})
</script>

<style>
.error-boundary {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
  text-align: center;
  min-height: 200px;
}

.error-boundary__icon {
  font-size: 48px;
  margin-bottom: 16px;
  color: var(--color-danger, #e53e3e);
}

.error-boundary__title {
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 8px;
  color: var(--color-text, #eee);
}

.error-boundary__message {
  font-size: 14px;
  color: var(--color-text-secondary, #888);
  margin: 0 0 24px;
  max-width: 400px;
}

.error-boundary__details {
  margin-bottom: 24px;
  text-align: left;
  width: 100%;
  max-width: 600px;
}

.error-boundary__details summary {
  cursor: pointer;
  font-size: 13px;
  color: var(--color-text-secondary, #888);
  margin-bottom: 8px;
}

.error-boundary__stack {
  background: var(--color-bg-alt, #1a1a1a);
  border: 1px solid var(--color-border, #333);
  border-radius: 6px;
  padding: 12px;
  font-size: 11px;
  color: var(--color-danger, #e53e3e);
  white-space: pre-wrap;
  word-break: break-all;
  overflow-x: auto;
  max-height: 200px;
  overflow-y: auto;
}

.error-boundary__retry {
  padding: 8px 20px;
  background: var(--color-primary, #6366f1);
  color: #fff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: opacity 0.2s;
}

.error-boundary__retry:hover {
  opacity: 0.85;
}
</style>
