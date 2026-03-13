<script setup lang="ts">
import { useThemeStore, type ThemeName, type LayoutName } from '../stores/theme'

const themeStore = useThemeStore()

// 主题选项配置
const themeOptions: {
  name: ThemeName
  label: string
  colors: { bg: string; surface: string; primary: string; text: string }
}[] = [
  {
    name: 'dark-pro',
    label: '暗黑 Pro',
    colors: { bg: '#0d0f14', surface: '#1e2128', primary: '#7c6af7', text: '#e6eaf0' },
  },
  {
    name: 'light-clean',
    label: '浅色简洁',
    colors: { bg: '#ffffff', surface: '#ffffff', primary: '#5b4cf0', text: '#1a1d24' },
  },
  {
    name: 'nord',
    label: 'Nord',
    colors: { bg: '#2e3440', surface: '#3b4252', primary: '#88c0d0', text: '#eceff4' },
  },
  {
    name: 'solarized-dark',
    label: 'Solarized Dark',
    colors: { bg: '#002b36', surface: '#073642', primary: '#268bd2', text: '#eee8d5' },
  },
  {
    name: 'catppuccin',
    label: 'Catppuccin',
    colors: { bg: '#1e1e2e', surface: '#313244', primary: '#cba6f7', text: '#cdd6f4' },
  },
]

// 布局选项配置
const layoutOptions: { name: LayoutName; label: string; description: string; icon: string }[] = [
  {
    name: 'classic',
    label: '经典',
    description: '左侧边栏，传统布局',
    icon: '⊟',
  },
  {
    name: 'compact',
    label: '紧凑',
    description: '更小间距，高密度信息',
    icon: '⊞',
  },
  {
    name: 'zen',
    label: '专注',
    description: '极简模式，最大聊天区',
    icon: '◉',
  },
]

function selectTheme(themeName: ThemeName): void {
  themeStore.applyTheme(themeName)
}

function selectLayout(layoutName: LayoutName): void {
  themeStore.applyLayout(layoutName)
}
</script>

<template>
  <div class="theme-switcher">
    <!-- 颜色主题选择 -->
    <section class="section">
      <h3 class="section-title">颜色主题</h3>
      <div class="theme-list">
        <button
          v-for="option in themeOptions"
          :key="option.name"
          class="theme-item"
          :class="{ 'theme-item--active': themeStore.theme === option.name }"
          :aria-label="`选择 ${option.label} 主题`"
          :aria-pressed="themeStore.theme === option.name"
          @click="selectTheme(option.name)"
        >
          <!-- 色块预览 -->
          <span
            class="theme-preview"
            :style="{
              background: option.colors.bg,
              border: `2px solid ${option.colors.surface}`,
            }"
          >
            <span
              class="theme-preview__dot"
              :style="{ background: option.colors.primary }"
            />
            <span
              class="theme-preview__dot"
              :style="{ background: option.colors.text, opacity: 0.5 }"
            />
          </span>

          <!-- 主题名称 -->
          <span class="theme-label">{{ option.label }}</span>

          <!-- 选中标记 -->
          <span
            v-if="themeStore.theme === option.name"
            class="theme-check"
            aria-hidden="true"
          >✓</span>
        </button>
      </div>
    </section>

    <!-- 系统主题跟随 -->
    <section class="section">
      <label class="follow-system">
        <input
          v-model="themeStore.followSystem"
          type="checkbox"
          class="follow-system__checkbox"
        />
        <span class="follow-system__label">跟随系统主题</span>
      </label>
    </section>

    <!-- 布局风格选择 -->
    <section class="section">
      <h3 class="section-title">布局风格</h3>
      <div class="layout-list">
        <button
          v-for="option in layoutOptions"
          :key="option.name"
          class="layout-item"
          :class="{ 'layout-item--active': themeStore.layout === option.name }"
          :aria-label="`选择 ${option.label} 布局`"
          :aria-pressed="themeStore.layout === option.name"
          @click="selectLayout(option.name)"
        >
          <span class="layout-icon" aria-hidden="true">{{ option.icon }}</span>
          <div class="layout-info">
            <span class="layout-label">{{ option.label }}</span>
            <span class="layout-desc">{{ option.description }}</span>
          </div>
          <span
            v-if="themeStore.layout === option.name"
            class="layout-check"
            aria-hidden="true"
          >✓</span>
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.theme-switcher {
  padding: 16px;
  min-width: 280px;
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
}

.section {
  margin-bottom: 20px;
}

.section:last-child {
  margin-bottom: 0;
}

.section-title {
  font-size: 12px;
  font-weight: 600;
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin: 0 0 10px 0;
}

/* 主题列表 */
.theme-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.theme-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--color-text);
  cursor: pointer;
  transition: background var(--transition-fast), border-color var(--transition-fast);
  width: 100%;
  text-align: left;
}

.theme-item:hover {
  background: var(--color-bg-tertiary);
  border-color: var(--color-border);
}

.theme-item--active {
  background: var(--color-bg-tertiary);
  border-color: var(--color-primary);
}

/* 色块预览 */
.theme-preview {
  display: flex;
  align-items: center;
  gap: 3px;
  width: 36px;
  height: 24px;
  border-radius: var(--radius-sm);
  padding: 4px 6px;
  flex-shrink: 0;
}

.theme-preview__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.theme-label {
  flex: 1;
  font-size: 14px;
  color: var(--color-text);
}

.theme-check {
  color: var(--color-primary);
  font-size: 14px;
  font-weight: 600;
}

/* 系统主题跟随 */
.follow-system {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 2px;
}

.follow-system__checkbox {
  width: 16px;
  height: 16px;
  cursor: pointer;
  accent-color: var(--color-primary);
}

.follow-system__label {
  font-size: 14px;
  color: var(--color-text-secondary);
}

/* 布局列表 */
.layout-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.layout-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--color-text);
  cursor: pointer;
  transition: background var(--transition-fast), border-color var(--transition-fast);
  width: 100%;
  text-align: left;
}

.layout-item:hover {
  background: var(--color-bg-tertiary);
  border-color: var(--color-border);
}

.layout-item--active {
  background: var(--color-bg-tertiary);
  border-color: var(--color-primary);
}

.layout-icon {
  font-size: 18px;
  width: 28px;
  text-align: center;
  flex-shrink: 0;
  color: var(--color-text-secondary);
}

.layout-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.layout-label {
  font-size: 14px;
  color: var(--color-text);
}

.layout-desc {
  font-size: 12px;
  color: var(--color-text-muted);
}

.layout-check {
  color: var(--color-primary);
  font-size: 14px;
  font-weight: 600;
}
</style>
