<script setup lang="ts">
import { ref } from 'vue'
import { useThemeStore } from '../stores/theme'
import { useI18nStore } from '../stores/i18n'
import { useUpdateStore } from '../stores/update'
import { useAuthStore } from '../stores/auth'
import { SUPPORTED_LOCALES } from '../locales'
import ThemeSwitcher from '../components/ThemeSwitcher.vue'
import UpdateBanner from '../components/update/UpdateBanner.vue'

const themeStore = useThemeStore()
const i18nStore = useI18nStore()
const updateStore = useUpdateStore()
const authStore = useAuthStore()

const activeTab = ref<'general' | 'auth' | 'about'>('general')

const APP_VERSION = '0.1.0'

async function handleLocaleChange(locale: string) {
  await i18nStore.setLocale(locale)
}

function handleLogout() {
  if (window.confirm('确认注销？')) {
    authStore.logout()
  }
}
</script>

<template>
  <div class="settings-page">
    <UpdateBanner />

    <div class="settings-header">
      <h2>设置</h2>
    </div>

    <!-- Tab 导航 -->
    <div class="settings-tabs">
      <button
        class="settings-tab"
        :class="{ 'settings-tab--active': activeTab === 'general' }"
        @click="activeTab = 'general'"
      >
        通用
      </button>
      <button
        class="settings-tab"
        :class="{ 'settings-tab--active': activeTab === 'auth' }"
        @click="activeTab = 'auth'"
      >
        认证
      </button>
      <button
        class="settings-tab"
        :class="{ 'settings-tab--active': activeTab === 'about' }"
        @click="activeTab = 'about'"
      >
        关于
      </button>
    </div>

    <!-- 通用设置 -->
    <div v-if="activeTab === 'general'" class="settings-content">
      <!-- 主题 -->
      <section class="settings-section">
        <h3 class="settings-section-title">主题</h3>
        <ThemeSwitcher />
      </section>

      <!-- 语言 -->
      <section class="settings-section">
        <h3 class="settings-section-title">界面语言</h3>
        <select
          class="form-select"
          :value="i18nStore.locale"
          @change="handleLocaleChange(($event.target as HTMLSelectElement).value)"
        >
          <option
            v-for="locale in SUPPORTED_LOCALES"
            :key="locale.code"
            :value="locale.code"
          >
            {{ locale.nativeName }}
          </option>
        </select>
        <p class="settings-hint">Claude Code 的输出语言将跟随界面语言设置</p>
      </section>

      <!-- 系统主题跟随 -->
      <section class="settings-section">
        <h3 class="settings-section-title">其他选项</h3>
        <label class="toggle-row">
          <span>跟随系统主题（深色/浅色）</span>
          <label class="toggle-switch">
            <input
              type="checkbox"
              :checked="themeStore.followSystem"
              @change="themeStore.followSystem = !themeStore.followSystem"
            />
            <span class="toggle-switch__track"></span>
          </label>
        </label>
      </section>

      <!-- 更新 -->
      <section class="settings-section">
        <h3 class="settings-section-title">自动更新</h3>
        <label class="toggle-row">
          <span>自动检测新版本</span>
          <label class="toggle-switch">
            <input
              type="checkbox"
              :checked="updateStore.autoCheckEnabled"
              @change="updateStore.setAutoCheck(!updateStore.autoCheckEnabled)"
            />
            <span class="toggle-switch__track"></span>
          </label>
        </label>
        <div class="update-check-row">
          <span v-if="updateStore.isChecking" class="text-secondary">检测中...</span>
          <span v-else-if="updateStore.hasUpdate" class="text-success">
            发现新版本 v{{ updateStore.latestVersion }}
          </span>
          <span v-else class="text-secondary">当前已是最新版本 v{{ APP_VERSION }}</span>
          <button
            class="btn btn--secondary btn--sm"
            :disabled="updateStore.isChecking"
            @click="updateStore.checkForUpdates()"
          >
            手动检测
          </button>
        </div>
      </section>
    </div>

    <!-- 认证设置 -->
    <div v-if="activeTab === 'auth'" class="settings-content">
      <section class="settings-section">
        <h3 class="settings-section-title">认证状态</h3>

        <div v-if="authStore.isAuthenticated" class="auth-status auth-status--ok">
          <div class="auth-status-icon">✓</div>
          <div class="auth-status-info">
            <div class="auth-status-label">已认证</div>
            <div class="auth-status-detail">
              通过
              <code>{{ authStore.loginMethod === 'env' ? '环境变量' : 'OAuth' }}</code>
              认证
            </div>
          </div>
          <button class="btn btn--danger btn--sm" @click="handleLogout">注销</button>
        </div>

        <div v-else class="auth-status auth-status--error">
          <div class="auth-status-icon">✗</div>
          <div class="auth-status-info">
            <div class="auth-status-label">未认证</div>
            <div class="auth-status-detail">请前往登录页完成认证</div>
          </div>
        </div>
      </section>

      <section class="settings-section">
        <h3 class="settings-section-title">环境变量配置</h3>
        <div class="code-block">
          <pre>export ANTHROPIC_AUTH_TOKEN=your_token_here
export ANTHROPIC_BASE_URL=https://api.anthropic.com  # 可选</pre>
        </div>
        <p class="settings-hint">推荐使用环境变量方式认证，无需在界面中输入凭据。</p>
      </section>
    </div>

    <!-- 关于 -->
    <div v-if="activeTab === 'about'" class="settings-content">
      <section class="settings-section">
        <h3 class="settings-section-title">Claude Code UI</h3>
        <div class="about-info">
          <div class="about-row">
            <span class="about-label">版本</span>
            <span class="about-value">v{{ APP_VERSION }}</span>
          </div>
          <div class="about-row">
            <span class="about-label">技术栈</span>
            <span class="about-value">Vue 3 + TypeScript + Vite + Wails v2</span>
          </div>
          <div class="about-row">
            <span class="about-label">许可证</span>
            <span class="about-value">MIT License</span>
          </div>
        </div>
      </section>

      <section class="settings-section">
        <h3 class="settings-section-title">免责声明</h3>
        <div class="disclaimer">
          <p>
            本项目为个人开发者作品，仅供学习和个人使用。本项目与 Anthropic 公司无任何关联，不是
            Anthropic 的官方产品。Claude Code 是 Anthropic 的商标。请遵守
            <a href="https://www.anthropic.com/legal/consumer-terms" target="_blank" rel="noopener">
              Claude 使用条款
            </a>
            。
          </p>
          <p>本软件按"原样"提供，不附带任何明示或暗示的保证。使用本软件的风险由用户自行承担。</p>
        </div>
      </section>

      <section class="settings-section">
        <h3 class="settings-section-title">相关链接</h3>
        <div class="links">
          <a
            href="https://github.com/your-username/claude-code-ui"
            target="_blank"
            rel="noopener"
            class="link-item"
          >
            GitHub 仓库
          </a>
          <a
            href="https://github.com/your-username/claude-code-ui/issues"
            target="_blank"
            rel="noopener"
            class="link-item"
          >
            反馈问题
          </a>
          <a
            href="https://github.com/your-username/claude-code-ui/releases"
            target="_blank"
            rel="noopener"
            class="link-item"
          >
            版本发布
          </a>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.settings-page {
  padding: 24px;
  max-width: 700px;
  margin: 0 auto;
}

.settings-header h2 {
  font-size: 22px;
  font-weight: 700;
  margin: 0 0 20px;
}

.settings-tabs {
  display: flex;
  gap: 4px;
  border-bottom: 1px solid var(--color-border, #333);
  margin-bottom: 24px;
}

.settings-tab {
  padding: 8px 16px;
  border: none;
  background: transparent;
  color: var(--color-text-secondary, #888);
  cursor: pointer;
  font-size: 14px;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
  transition: color 0.2s, border-color 0.2s;
}

.settings-tab:hover {
  color: var(--color-text, #eee);
}

.settings-tab--active {
  color: var(--color-primary, #6366f1);
  border-bottom-color: var(--color-primary, #6366f1);
  font-weight: 500;
}

.settings-content {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.settings-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.settings-section-title {
  font-size: 12px;
  font-weight: 600;
  color: var(--color-text-secondary, #aaa);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin: 0;
}

.settings-hint {
  font-size: 12px;
  color: var(--color-text-secondary, #888);
  margin: 0;
}

.radio-group {
  display: flex;
  gap: 16px;
}

.radio-option {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  font-size: 14px;
}

.form-select {
  padding: 8px 12px;
  background: var(--color-surface, #1e1e1e);
  border: 1px solid var(--color-border, #333);
  border-radius: 6px;
  color: var(--color-text, #eee);
  font-size: 14px;
  outline: none;
  cursor: pointer;
  max-width: 200px;
}

.form-select:focus {
  border-color: var(--color-primary, #6366f1);
}

.toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  cursor: pointer;
}

.toggle-switch {
  position: relative;
  display: inline-block;
  width: 36px;
  height: 20px;
  flex-shrink: 0;
}

.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-switch__track {
  position: absolute;
  inset: 0;
  background: var(--color-border, #555);
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.2s;
}

.toggle-switch input:checked + .toggle-switch__track {
  background: var(--color-primary, #6366f1);
}

.toggle-switch__track::before {
  content: '';
  position: absolute;
  width: 14px;
  height: 14px;
  left: 3px;
  top: 3px;
  background: #fff;
  border-radius: 50%;
  transition: transform 0.2s;
}

.toggle-switch input:checked + .toggle-switch__track::before {
  transform: translateX(16px);
}

.update-check-row {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
}

.text-secondary {
  color: var(--color-text-secondary, #888);
}

.text-success {
  color: var(--color-success, #48bb78);
}

.auth-status {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-radius: 8px;
  border: 1px solid var(--color-border, #333);
}

.auth-status--ok {
  border-color: var(--color-success, #48bb78);
  background: rgba(72, 187, 120, 0.08);
}

.auth-status--error {
  border-color: var(--color-danger, #e53e3e);
  background: rgba(229, 62, 62, 0.08);
}

.auth-status-icon {
  font-size: 20px;
  font-weight: 700;
  width: 32px;
  text-align: center;
}

.auth-status--ok .auth-status-icon {
  color: var(--color-success, #48bb78);
}

.auth-status--error .auth-status-icon {
  color: var(--color-danger, #e53e3e);
}

.auth-status-info {
  flex: 1;
}

.auth-status-label {
  font-weight: 600;
  font-size: 14px;
}

.auth-status-detail {
  font-size: 12px;
  color: var(--color-text-secondary, #888);
  margin-top: 2px;
}

.auth-status-detail code {
  background: var(--color-code-bg, #1e1e1e);
  color: var(--color-text, inherit);
  padding: 1px 4px;
  border-radius: 3px;
  font-size: 11px;
}

.code-block {
  background: var(--color-code-bg, #1e1e1e);
  border: 1px solid var(--color-border, #333);
  border-radius: 6px;
  padding: 12px 16px;
}

.code-block pre {
  margin: 0;
  font-family: 'Fira Code', 'Cascadia Code', monospace;
  font-size: 13px;
  color: var(--color-text, #eee);
  white-space: pre-wrap;
}

.about-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.about-row {
  display: flex;
  gap: 16px;
  font-size: 14px;
}

.about-label {
  color: var(--color-text-secondary, #888);
  min-width: 80px;
}

.about-value {
  color: var(--color-text, #eee);
}

.disclaimer {
  font-size: 13px;
  color: var(--color-text-secondary, #888);
  line-height: 1.6;
}

.disclaimer p {
  margin: 0 0 8px;
}

.disclaimer a {
  color: var(--color-primary, #6366f1);
  text-decoration: none;
}

.links {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.link-item {
  color: var(--color-primary, #6366f1);
  text-decoration: none;
  font-size: 14px;
  padding: 6px 12px;
  border: 1px solid var(--color-primary, #6366f1);
  border-radius: 6px;
  transition: background 0.2s;
}

.link-item:hover {
  background: rgba(99, 102, 241, 0.1);
}

.btn {
  padding: 6px 14px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  transition: opacity 0.2s;
}

.btn:hover:not(:disabled) {
  opacity: 0.85;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn--secondary {
  background: var(--color-bg-tertiary, #2a2a2a);
  color: var(--color-text, #eee);
  border: 1px solid var(--color-border, #444);
}

.btn--danger {
  background: var(--color-danger, #e53e3e);
  color: #fff;
}

.btn--sm {
  padding: 4px 10px;
  font-size: 12px;
}
</style>
