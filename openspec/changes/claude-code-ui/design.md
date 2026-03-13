## Context

Claude Code 是 Anthropic 推出的命令行 AI 编程助手，功能强大但门槛较高。桌面端开发者习惯图形界面，CLI 工具对他们不够友好。本项目构建一套 **Web + 桌面双端 GUI**，通过共享 Vue 3 组件库，覆盖两种使用场景，同时遵循 SDD（规范驱动开发）和 TDD（测试驱动开发）规范。

当前状态：空白项目，全新构建。

## Goals / Non-Goals

**Goals:**
- 构建功能完整的 Claude Code 图形界面（Web + 桌面）
- Web 端与桌面端共享 Vue 3 组件，最大化代码复用
- 提供流畅的流式聊天体验（SSE）
- 支持完整的会话、MCP、插件、主题、i18n 管理
- 遵循 SDD + TDD：先写规范，先写测试，后写实现

**Non-Goals:**
- 不替换 Claude Code CLI，仅提供 GUI 封装
- 不实现自有 AI 模型或推理引擎
- 不提供团队协作/多用户功能（个人开发者工具）
- 不在桌面端嵌入完整浏览器（使用 Wails 原生 WebView）

## Decisions

### D1：前端框架选择 Vue 3 + TypeScript

**决策**: 使用 Vue 3 Composition API + TypeScript。

**理由**:
- 用户明确要求 Vue；与 Wails 的 WebView 集成成熟
- Composition API 更易于逻辑复用（composables），适合 Web/桌面共享
- TypeScript 提供类型安全，降低大型项目维护成本

**备选方案**: React —— 生态更大，但与 Wails 的集成需要更多配置，且用户偏好 Vue。

---

### D2：桌面端使用 Wails v2 + Go

**决策**: Wails v2，Go 后端提供系统 API 桥接。

**理由**:
- Wails 原生支持 Vue，WebView 加载本地 HTML/JS，与 Web 端代码高度共享
- Go 语言轻量高效，跨平台编译简单
- 比 Electron 内存占用小得多，更适合开发者工具

**备选方案**: Tauri（Rust）—— 更轻量，但 Rust 学习曲线陡，社区 Vue 支持相对弱。

---

### D3：Web/桌面代码共享策略

**决策**: 共享 Vue 组件库 + Composables；平台差异通过 **抽象适配层**（`platform/`）隔离。

架构：
```
packages/
  shared/        # 共享 Vue 组件、composables、stores
  web/           # Vite SPA，直接引用 shared
  desktop/       # Wails 项目，frontend/ 引用 shared
```

平台适配层 `shared/src/platform/` 提供统一接口：
- `platform.fs` — Web 端用 REST API，桌面端用 Wails Go 绑定
- `platform.shell` — Web 端用 WebSocket，桌面端用 Wails Go 进程调用

---

### D4：Claude Code 集成方式

**决策**: 通过 **SDK/CLI 子进程** 调用 Claude Code，使用 SSE 流式传输响应。

- 桌面端：Go 后端 spawn `claude` CLI 进程，读取 stdout 流，通过 Wails 事件推送前端
- Web 端：Node.js/Go 后端服务，同样 spawn 子进程并通过 SSE 推送

**认证**:
1. 优先读取环境变量 `ANTHROPIC_BASE_URL` + `ANTHROPIC_AUTH_TOKEN`
2. 若无，引导用户通过 `/login` 完成 OAuth 登录

---

### D5：状态管理用 Pinia

**决策**: Pinia（Vue 3 官方推荐）。

**理由**: 轻量、类型友好、支持 SSR，适合中小型项目。Vuex 已逐渐退出历史舞台。

---

### D6：主题系统架构

**决策**: CSS 变量 + 主题类（`data-theme`）+ 组件风格切换。

- **颜色主题**: CSS 变量，切换 `data-theme` 属性（dark / light / solarized / nord 等）
- **布局风格**: 独立的布局组件集（compact / spacious / sidebar-first 等）
- 主题配置持久化到 localStorage / 桌面端本地文件

---

### D7：测试策略（TDD）

**决策**: 单元测试用 **Vitest**，E2E 测试用 **Playwright**，组件测试用 **Vue Test Utils**。

- 先写测试（spec 驱动），再写实现
- 覆盖率目标：业务逻辑 ≥ 80%，组件快照测试关键 UI

---

### D8：多语言（i18n）

**决策**: Vue I18n v9，语言包按需加载。

- 界面语言随用户设置
- 调用 Claude Code 时，在系统提示词中注入语言指令，确保 AI 响应语言一致

## Risks / Trade-offs

| 风险 | 缓解措施 |
|------|----------|
| Wails WebView 在 Windows 上使用 Edge WebView2，兼容性可能有差异 | 使用标准 CSS/JS API，避免实验性特性；CI 中覆盖多平台测试 |
| Claude Code CLI 接口变更导致集成失效 | 版本锁定 + 适配层隔离，监控 Claude Code 更新日志 |
| 流式 SSE 在桌面端 Go 进程管理复杂 | 封装统一的 StreamManager，处理取消、超时、重连 |
| 共享组件库的 Web/桌面平台 API 差异 | 平台适配层强制隔离，单元测试 mock 平台 API |
| 命令白名单安全风险（绕过安全确认） | 白名单仅存本地，明确告知用户风险，不支持通配符危险命令 |

## Migration Plan

1. 初始化 monorepo 结构（`packages/shared`、`packages/web`、`packages/desktop`）
2. 搭建 CI 流水线（lint + test + build）
3. 按 capability 逐步实现，每个 capability 配套测试
4. Web 端先行，桌面端后集成（复用 shared 组件）
5. 发布 GitHub Releases，桌面端打包上传 artifacts

## Open Questions

- 桌面端是否需要支持系统托盘（System Tray）常驻后台？（建议：v1 暂不支持，v2 考虑）
- 文件编辑器是否需要完整 IDE 功能（如 Monaco Editor）？（建议：集成 Monaco，提供语法高亮和 diff 视图）
- 自动更新是否需要静默安装？（建议：仅通知，用户手动下载，避免权限问题）

---

## Implementation Notes（实现踩坑记录）

### N1：Vue 3 子组件先于父组件 mount 的时序陷阱

**场景**: 在 `AppLayout.vue`（子组件）的 `onMounted` 中从 URL 读取 sessionId 并恢复会话，
结果发现 sessions 列表总是空的。

**根因**: Vue 3 中子组件的 `onMounted` 在父组件的 `onMounted` 之前执行。`AppLayout` 是
`App.vue` 的子组件，而 `sessionStore.loadFromStorage()` 在 `App.vue` 的 `onMounted` 里
调用，导致 AppLayout 拿到空列表时就尝试查找 sessionId。

**修复**: 将 URL 恢复逻辑完整移至 `App.vue` 的 `onMounted`，确保在 `loadFromStorage()`
和 `loadFromServer()` 全部完成后再处理 URL 参数。

---

### N2：Vue 3 Composition API 中 computed 的暂时性死区

**场景**: `shouldRender` computed 引用了 `hasToolCalls`，但 `hasToolCalls` 在文件中
声明在 `shouldRender` 之后，导致运行时报错。

**根因**: ES 模块中 `const` 存在暂时性死区（TDZ）。Vue 的 `computed()` 工厂函数在调用
时立即求值，若依赖的 computed ref 尚未声明（在 TDZ 中），则抛出
`Cannot access 'xxx' before initialization`。

**修复**: 严格保证声明顺序：先声明被依赖的 computed，再声明依赖它们的 computed：
```
textContent → toolCalls → hasToolCalls → completedToolCalls → currentTool
→ showStreamingProgress → shouldRender
```

---

### N3：macOS 26 Tahoe beta 导致 wails build 卡死

**场景**: 执行 `wails build` 时，进度停在 "Generating bindings..." 永不完成。

**根因**: Wails v2 的 binding 生成步骤会将临时二进制写入 `/tmp` 并执行。macOS 26 Tahoe
beta 的 dyld 验证层拒绝执行来自 `/tmp` 的未签名二进制，进程卡在 `_dyld_start`。

**修复**: 使用 `wails build -skipbindings`（binding 文件已存在于 `frontend/wailsjs/`）。

---

### N4：pnpm workspace 中 vue-tsc 类型检查极慢

**场景**: `desktop/frontend` 的 build 脚本包含 `vue-tsc --noEmit && vite build`，
在 wails build 时 "Compiling frontend" 步骤长时间无响应。

**根因**: vue-tsc 对 workspace symlink 的 `@claude-code-ui/shared` 包进行完整类型检查，
包含大量组件，速度极慢（甚至卡死）。

**修复**: 将 `desktop/frontend/package.json` 的 build 脚本改为 `"build": "vite build"`，
跳过 vue-tsc 类型检查步骤（类型检查可在 CI 中单独执行）。

---

### N5：loadSessionMessages 缓存导致重复点击不刷新

**场景**: 点击一个已访问过的会话，消息列表不更新（显示旧数据）。

**根因**: `loadSessionMessages` 内有 `if (!force && session.messages.length > 0) return`
的优化，已有消息时直接跳过网络请求。

**修复**: 在用户主动切换会话时（`navigateToSession`）和刷新恢复时，均传入 `force=true`
强制重新拉取。默认 `force=false` 保留用于启动时的快速恢复场景。

---

### N6：Array.findLast 兼容性问题

**场景**: 在 Wails WebView（基于系统 WebView，版本可能较旧）中调用
`toolCalls.value.findLast(...)` 导致运行时错误。

**修复**: 用手动倒序 for 循环替代：
```typescript
for (let i = arr.length - 1; i >= 0; i--) {
  if (condition(arr[i])) return arr[i]
}
```
