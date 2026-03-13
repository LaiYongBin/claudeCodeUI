<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { usePluginStore } from '../stores/plugin'
import type { Plugin } from '../types'

const pluginStore = usePluginStore()

onMounted(() => {
  pluginStore.loadPlugins()
})

const configuringPlugin = ref<Plugin | null>(null)
const showConfigDialog = ref(false)
const configValues = ref<Record<string, unknown>>({})

function openConfig(plugin: Plugin): void {
  configuringPlugin.value = plugin
  configValues.value = { ...plugin.config }
  showConfigDialog.value = true
}

function closeConfig(): void {
  showConfigDialog.value = false
  configuringPlugin.value = null
  configValues.value = {}
}

function saveConfig(): void {
  if (configuringPlugin.value) {
    pluginStore.updateConfig(configuringPlugin.value.id, configValues.value)
  }
  closeConfig()
}

function confirmUninstall(plugin: Plugin): void {
  if (window.confirm(`确认卸载插件「${plugin.name}」？`)) {
    pluginStore.uninstallPlugin(plugin.id)
  }
}
</script>

<template>
  <div class="settings-page">
    <div class="settings-page__header">
      <h2>插件管理</h2>
    </div>

    <!-- 加载中 -->
    <div class="loading-state" v-if="pluginStore.loading">
      <p>加载中...</p>
    </div>

    <!-- 插件列表 -->
    <div class="plugin-list" v-else-if="pluginStore.plugins.length > 0">
      <div class="plugin-item" v-for="plugin in pluginStore.plugins" :key="plugin.id">
        <div class="plugin-item__info">
          <div class="plugin-item__title">
            <span class="plugin-item__name">{{ plugin.name }}</span>
            <span class="plugin-item__version">v{{ plugin.version }}</span>
          </div>
          <p class="plugin-item__desc">{{ plugin.description }}</p>
        </div>
        <div class="plugin-item__actions">
          <!-- 配置按钮（仅 configurable=true 时显示） -->
          <button
            v-if="plugin.configurable"
            class="btn btn--icon"
            title="配置"
            @click="openConfig(plugin)"
          >
            &#9881;
          </button>
          <!-- 启用/禁用开关 -->
          <label class="toggle-switch">
            <input
              type="checkbox"
              :checked="plugin.enabled"
              @change="pluginStore.togglePlugin(plugin.id)"
            />
            <span class="toggle-switch__track"></span>
          </label>
          <!-- 卸载按钮 -->
          <button class="btn btn--danger" @click="confirmUninstall(plugin)">卸载</button>
        </div>
      </div>
    </div>
    <div class="empty-state" v-else>
      <p>暂无已安装的插件</p>
    </div>

    <!-- 配置对话框 -->
    <div class="dialog-overlay" v-if="showConfigDialog && configuringPlugin" @click.self="closeConfig">
      <div class="dialog">
        <div class="dialog__header">
          <h3>配置 {{ configuringPlugin.name }}</h3>
          <button class="btn btn--icon" @click="closeConfig">&#10005;</button>
        </div>
        <div class="dialog__body">
          <div
            class="form-field"
            v-for="(_, key) in configuringPlugin.config"
            :key="key"
          >
            <label class="form-label">{{ key }}</label>
            <input
              class="form-input"
              :value="configValues[key]"
              @input="configValues[key] = ($event.target as HTMLInputElement).value"
            />
          </div>
        </div>
        <div class="dialog__footer">
          <button class="btn btn--secondary" @click="closeConfig">取消</button>
          <button class="btn btn--primary" @click="saveConfig">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.settings-page {
  padding: 24px;
  max-width: 800px;
  margin: 0 auto;
}

.settings-page__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.settings-page__header h2 {
  font-size: 20px;
  font-weight: 600;
  margin: 0;
}

.plugin-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.plugin-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background: var(--color-surface, #1e1e1e);
  border: 1px solid var(--color-border, #333);
  border-radius: 8px;
}

.plugin-item__info {
  flex: 1;
  min-width: 0;
}

.plugin-item__title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.plugin-item__name {
  font-weight: 600;
  font-size: 15px;
}

.plugin-item__version {
  font-size: 12px;
  color: var(--color-text-secondary, #888);
  background: var(--color-bg-alt, #2a2a2a);
  padding: 2px 6px;
  border-radius: 4px;
}

.plugin-item__desc {
  font-size: 13px;
  color: var(--color-text-secondary, #888);
  margin: 0;
}

.plugin-item__actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

/* Toggle switch */
.toggle-switch {
  position: relative;
  display: inline-block;
  width: 36px;
  height: 20px;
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
  background: var(--color-primary, #007bff);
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

.loading-state {
  text-align: center;
  padding: 48px 24px;
  color: var(--color-text-secondary, #888);
}

.empty-state {
  text-align: center;
  padding: 48px 24px;
  color: var(--color-text-secondary, #888);
  border: 1px dashed var(--color-border, #ccc);
  border-radius: 8px;
}

/* Buttons */
.btn {
  padding: 6px 14px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  transition: opacity 0.2s;
}

.btn:hover {
  opacity: 0.85;
}

.btn--primary {
  background: var(--color-primary, #007bff);
  color: #fff;
}

.btn--secondary {
  background: var(--color-bg-alt, #2a2a2a);
  color: var(--color-text, #eee);
  border: 1px solid var(--color-border, #444);
}

.btn--danger {
  background: var(--color-danger, #e53e3e);
  color: #fff;
}

.btn--icon {
  background: transparent;
  color: var(--color-text-secondary, #888);
  padding: 4px 8px;
  font-size: 16px;
}

/* Dialog */
.dialog-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.dialog {
  background: var(--color-surface, #1e1e1e);
  border: 1px solid var(--color-border, #333);
  border-radius: 12px;
  width: 480px;
  max-width: 90vw;
}

.dialog__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid var(--color-border, #333);
}

.dialog__header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.dialog__body {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.dialog__footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 16px 20px;
  border-top: 1px solid var(--color-border, #333);
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text-secondary, #aaa);
}

.form-input {
  padding: 8px 12px;
  background: var(--color-bg, #111);
  border: 1px solid var(--color-border, #444);
  border-radius: 6px;
  color: var(--color-text, #eee);
  font-size: 14px;
  outline: none;
}

.form-input:focus {
  border-color: var(--color-primary, #007bff);
}
</style>
