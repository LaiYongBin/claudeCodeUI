<template>
  <div class="login-page" data-testid="login-page">
    <div class="login-container">
      <!-- Logo 和标题 -->
      <div class="login-header">
        <div class="login-logo">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="48" height="48" rx="12" fill="#CC785C" />
            <text x="24" y="32" text-anchor="middle" font-size="24" fill="white" font-weight="bold">C</text>
          </svg>
        </div>
        <h1 class="login-title">Claude Code UI</h1>
        <p class="login-subtitle">请选择登录方式以继续</p>
      </div>

      <!-- 错误提示 -->
      <div v-if="authStore.error" class="login-error" role="alert">
        <span class="login-error__icon">⚠</span>
        <span>{{ authStore.error }}</span>
      </div>

      <!-- 登录进度 -->
      <div v-if="authStore.isLoading" class="login-loading">
        <div class="login-loading__spinner" />
        <span>正在登录，请稍候...</span>
      </div>

      <div v-else class="login-methods">
        <!-- 方式一：环境变量 -->
        <div class="login-method">
          <div class="login-method__header">
            <h2 class="login-method__title">方式一：环境变量</h2>
            <p class="login-method__desc">在终端中设置 API Key，然后启动本应用</p>
          </div>
          <pre class="login-method__code"><code>export ANTHROPIC_API_KEY="your-api-key"</code></pre>
          <button
            class="login-method__btn login-method__btn--secondary"
            :disabled="authStore.isLoading"
            @click="handleEnvCheck"
          >
            检测环境变量
          </button>
        </div>

        <div class="login-divider">
          <span>或</span>
        </div>

        <!-- 方式二：OAuth -->
        <div class="login-method">
          <div class="login-method__header">
            <h2 class="login-method__title">方式二：Claude Code 授权</h2>
            <p class="login-method__desc">通过 Claude Code CLI 完成 OAuth 授权登录</p>
          </div>
          <button
            class="login-method__btn login-method__btn--primary"
            :disabled="authStore.isLoading"
            data-testid="oauth-login-btn"
            @click="handleOAuthLogin"
          >
            使用 Claude Code 登录
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '../../stores/auth'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const router = useRouter()

async function handleEnvCheck(): Promise<void> {
  const ok = await authStore.detectEnvAuth()
  if (ok) {
    router.push({ name: 'Chat' })
  } else {
    authStore.error = '未检测到环境变量，请确认已设置 ANTHROPIC_API_KEY'
  }
}

async function handleOAuthLogin(): Promise<void> {
  try {
    await authStore.loginWithClaude()
    router.push({ name: 'Chat' })
  } catch {
    // error 已由 store 设置
  }
}
</script>

<style scoped>
.login-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: var(--color-bg, #1a1a2e);
  padding: 16px;
}

.login-container {
  width: 100%;
  max-width: 480px;
  background: var(--color-surface, #16213e);
  border-radius: 16px;
  padding: 40px 32px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.login-logo {
  display: flex;
  justify-content: center;
  margin-bottom: 16px;
}

.login-title {
  font-size: 24px;
  font-weight: 700;
  color: var(--color-text-primary, #e2e8f0);
  margin: 0 0 8px;
}

.login-subtitle {
  font-size: 14px;
  color: var(--color-text-secondary, #94a3b8);
  margin: 0;
}

.login-error {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: 8px;
  color: #f87171;
  font-size: 14px;
  margin-bottom: 24px;
}

.login-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 24px;
  color: var(--color-text-secondary, #94a3b8);
  font-size: 14px;
}

.login-loading__spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(204, 120, 92, 0.3);
  border-top-color: #cc785c;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.login-methods {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.login-method {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.login-method__header {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.login-method__title {
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text-primary, #e2e8f0);
  margin: 0;
}

.login-method__desc {
  font-size: 13px;
  color: var(--color-text-secondary, #94a3b8);
  margin: 0;
}

.login-method__code {
  background: var(--color-code-bg, #0d1117);
  border: 1px solid var(--color-border, #30363d);
  border-radius: 8px;
  padding: 12px 16px;
  margin: 0;
  overflow-x: auto;
}

.login-method__code code {
  font-family: 'JetBrains Mono', 'Fira Code', monospace;
  font-size: 13px;
  color: #7ee787;
}

.login-method__btn {
  width: 100%;
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border: none;
  transition: opacity 0.2s, transform 0.1s;
}

.login-method__btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.login-method__btn:not(:disabled):active {
  transform: scale(0.98);
}

.login-method__btn--primary {
  background: #cc785c;
  color: white;
}

.login-method__btn--primary:not(:disabled):hover {
  background: #b86b50;
}

.login-method__btn--secondary {
  background: transparent;
  color: var(--color-text-primary, #e2e8f0);
  border: 1px solid var(--color-border, #30363d);
}

.login-method__btn--secondary:not(:disabled):hover {
  background: rgba(255, 255, 255, 0.05);
}

.login-divider {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--color-text-muted, #64748b);
  font-size: 13px;
}

.login-divider::before,
.login-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--color-border, #30363d);
}
</style>
