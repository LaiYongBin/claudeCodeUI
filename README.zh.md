# Claude Code UI

> 为 Claude Code 打造的现代化 Web 端 + 桌面端图形界面

[![CI](https://github.com/your-username/claude-code-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/your-username/claude-code-ui/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## 简介

Claude Code 是 Anthropic 推出的强大 AI 编程工具，但其命令行界面对桌面端开发者不够友好。`claude-code-ui` 提供了一套完整的图形界面解决方案：

- **Web 端**：基于 Vue 3 + Vite，可在任意现代浏览器中运行
- **桌面端**：基于 Wails v2（Go + Vue），支持 macOS / Windows / Linux

两端共享同一套 Vue 组件库，保证功能和视觉体验的一致性。

## 功能特性

### 核心功能
- 会话管理：创建、切换、删除、清空对话，支持历史搜索
- 流式聊天：实时流式响应输出，消息带时间戳，Markdown 渲染
- MCP 管理：MCP 服务器的添加、编辑、删除与状态监控
- 插件管理：插件的安装、启用/禁用与配置
- CLAUDE.md 编辑器：直接编辑或通过 Claude Code 自动修改全局配置
- 命令面板：自定义快捷命令、策略模板、内置命令快速入口
- 命令白名单：免除低风险命令的重复确认，支持"允许并加入白名单"
- 智能导航：最近项目与会话的快速访问，全局搜索（Ctrl+K）
- 文件编辑器：基于 Monaco Editor 的实时文件读取、编辑与保存

### 界面体验
- 多主题：Dark Pro（默认）、Light Clean、Nord、Solarized Dark、Catppuccin
- 多布局风格：Classic、Compact、Zen
- 多语言：简体中文、繁體中文、English、日本語、한국어
- Claude Code 输出语言跟随界面语言设置
- 自动检测更新（GitHub Releases）

## 快速开始

### 环境要求

- Node.js 18+
- pnpm 9+
- Go 1.21+（仅桌面端）
- Wails v2 CLI（仅桌面端）：`go install github.com/wailsapp/wails/v2/cmd/wails@latest`

### 安装依赖

```bash
pnpm install
```

### 启动 Web 端开发服务

```bash
pnpm dev:web
```

访问 http://localhost:5173

### 启动桌面端开发模式

```bash
pnpm dev:desktop
# 或在 packages/desktop 目录下执行：
# wails dev
```

### 认证配置

**方式一：环境变量（推荐）**
```bash
export ANTHROPIC_AUTH_TOKEN=your_token_here
export ANTHROPIC_BASE_URL=https://api.anthropic.com  # 可选
```

**方式二：界面登录**

启动后在登录页面点击"使用 Claude Code 登录"，完成 OAuth 绑定。

## 项目结构

```
claude-code-ui/
├── packages/
│   ├── shared/          # 共享 Vue 组件、composables、stores
│   ├── web/             # Web 端 (Vite SPA)
│   └── desktop/         # 桌面端 (Wails v2)
│       ├── frontend/    # 桌面端前端（引用 shared）
│       ├── app/         # Go 主应用
│       └── internal/    # Go 后端服务
├── e2e/                 # Playwright E2E 测试
├── .github/workflows/   # CI/CD 流水线
└── openspec/            # 项目规格文档
```

## 开发指南

### 运行测试

```bash
# 单元测试
pnpm test

# 监视模式
pnpm --filter @claude-code-ui/shared test:watch

# E2E 测试
pnpm test:e2e

# 覆盖率报告
pnpm --filter @claude-code-ui/shared test:coverage
```

### 代码规范

```bash
# Lint 检查
pnpm lint

# 自动修复
pnpm lint:fix

# 格式化
pnpm format

# 类型检查
pnpm typecheck
```

### 构建

```bash
# 构建 Web 端
pnpm build:web

# 构建桌面端（需要 Wails CLI）
pnpm build:desktop

# 构建全部
pnpm build:all
```

## 技术栈

| 层次 | 技术 |
|------|------|
| 前端框架 | Vue 3 + TypeScript + Vite |
| 状态管理 | Pinia |
| 路由 | Vue Router |
| 国际化 | Vue I18n v9 |
| 代码编辑器 | Monaco Editor |
| Markdown | marked + highlight.js |
| 桌面端框架 | Wails v2 (Go) |
| 单元测试 | Vitest + Vue Test Utils |
| E2E 测试 | Playwright |

## 发布下载

前往 [Releases](https://github.com/your-username/claude-code-ui/releases) 下载对应平台的安装包：

- `claude-code-ui.app.zip` — macOS
- `claude-code-ui-windows-amd64.exe` — Windows
- `claude-code-ui-linux-amd64` — Linux

## 贡献指南

欢迎提交 Issue 和 Pull Request。

开发流程遵循 SDD（规范驱动开发）和 TDD（测试驱动开发）：先完善 `openspec/` 规格文档，再编写测试，最后实现功能。

## 免责声明

> **本项目为个人开发者作品，仅供学习和个人使用。**
>
> 本项目与 Anthropic 公司无任何关联，不是 Anthropic 的官方产品。
> Claude Code 是 Anthropic 的商标。请遵守 [Claude 使用条款](https://www.anthropic.com/legal/consumer-terms)。
>
> 本软件按"原样"提供，不附带任何明示或暗示的保证。使用本软件的风险由用户自行承担。

## 许可证

[MIT License](LICENSE) © 2024 Personal Developer
