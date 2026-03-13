## Why

Claude Code 是一款强大的 AI 编程工具，但其命令行界面对桌面端开发者不够友好，缺乏直观的可视化操作和图形交互体验。为了让更多开发者能够高效使用 Claude Code，需要构建一套 Web 端 + 桌面端的图形界面，降低使用门槛并提升开发效率。

## What Changes

- **新增** Web 端应用（Vue 3 + Vite），可直接通过浏览器访问
- **新增** 桌面端应用（Wails + Vue 3），共享 Web 端代码，支持 macOS / Windows / Linux
- **新增** 会话管理系统：创建、切换、删除、清空对话
- **新增** 流式聊天界面：实时流式响应，消息带时间戳，支持语法高亮
- **新增** 认证系统：支持环境变量（`ANTHROPIC_BASE_URL` / `ANTHROPIC_AUTH_TOKEN`）及 `/login` 登录绑定
- **新增** MCP 服务器管理界面
- **新增** 插件管理界面
- **新增** CLAUDE.md 全局配置编辑器（支持直接编辑或让 Claude Code 代为编辑）
- **新增** 富文本输入：粘贴图片、上传文件、链接样式块
- **新增** 快捷命令面板：用户自定义常用命令、Claude Code 内置命令、当前项目信息
- **新增** 命令白名单管理：跳过低风险命令的确认提示，支持"允许并加入白名单"
- **新增** 智能导航：最近项目和会话快速访问
- **新增** 实时文件编辑器：直接在界面中读取、修改、保存文件
- **新增** 多主题 + 多组件风格切换（不仅是颜色，包括布局和样式）
- **新增** 多语言支持（i18n），Claude Code 输出语言跟随设置
- **新增** 自动检测更新（从 GitHub Releases 获取）
- **新增** README.zh.md 和 README.md 多语言文档

## Capabilities

### New Capabilities

- `auth`: 认证与授权 — 环境变量和 `/login` 登录流程，API Key 管理
- `session-management`: 会话管理 — 创建、切换、删除、清空对话，会话持久化
- `chat-interface`: 聊天界面 — 流式响应、消息时间戳、Markdown 渲染、语法高亮
- `rich-input`: 富媒体输入 — 图片粘贴、文件上传、链接样式块
- `mcp-management`: MCP 服务器管理 — 添加、编辑、删除、启用/禁用 MCP 服务器
- `plugin-management`: 插件管理 — 插件列表、安装、卸载、配置
- `claude-md-editor`: CLAUDE.md 编辑器 — 直接编辑或通过 Claude Code 编辑全局配置
- `command-palette`: 命令面板 — 常用命令快捷入口，项目信息展示
- `command-whitelist`: 命令白名单 — 管理自动允许的命令列表，减少重复确认
- `file-editor`: 实时文件编辑 — 界面内读取、修改和保存项目文件
- `smart-navigation`: 智能导航 — 最近项目和会话快速访问
- `theme-system`: 主题系统 — 多主题、多组件风格，支持暗黑模式
- `i18n`: 国际化 — 多语言界面，Claude Code 输出语言跟随设置
- `auto-update`: 自动更新 — GitHub Releases 检测与通知
- `desktop-app`: 桌面应用 — Wails 封装，与 Web 端共享 Vue 组件

### Modified Capabilities

（无现有规格需要修改）

## Impact

- **技术栈**: Vue 3 + TypeScript + Vite（前端）；Wails v2（桌面端 Go 后端）；Pinia（状态管理）；Vue I18n（多语言）；Vitest + Playwright（测试）
- **依赖**: Node.js 18+，Go 1.21+，Wails CLI，Claude Code CLI
- **接口**: 通过 Claude Code SDK / CLI 调用底层能力，HTTP SSE 实现流式响应
- **平台**: macOS / Windows / Linux（桌面端），现代浏览器（Web 端）
- **代码共享**: Web 端与桌面端共享 Vue 组件和业务逻辑，Wails 通过 Go 桥接提供系统级 API
