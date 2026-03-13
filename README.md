# Claude Code UI

> A modern Web & Desktop GUI for Claude Code

[![CI](https://github.com/your-username/claude-code-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/your-username/claude-code-ui/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

[中文文档](./README.zh.md)

## Overview

Claude Code is a powerful AI coding tool by Anthropic, but its CLI interface can be unfriendly for developers who prefer graphical applications. `claude-code-ui` provides a complete GUI solution:

- **Web App**: Vue 3 + Vite, runs in any modern browser
- **Desktop App**: Wails v2 (Go + Vue), supports macOS / Windows / Linux

Both share the same Vue component library for a consistent experience.

## Features

- Session management: create, switch, delete, clear conversations
- Streaming chat: real-time SSE output, timestamps, Markdown + syntax highlighting
- MCP server management: add, edit, delete, connection status monitoring
- Plugin management: install, enable/disable, configure
- CLAUDE.md editor: direct editing or AI-assisted editing
- Command palette: custom shortcuts, strategy templates, built-in commands
- Command whitelist: skip repetitive confirmations, "allow & add to whitelist"
- Smart navigation: recent projects/sessions, global search (Ctrl+K)
- File editor: Monaco-based real-time file read/edit/save
- Multi-theme: Dark Pro (default), Light Clean, Nord, Solarized Dark, Catppuccin
- Multi-layout: Classic, Compact, Zen
- Multi-language: zh-CN, zh-TW, en-US, ja-JP, ko-KR
- Auto-update: GitHub Releases detection

## Quick Start

### Requirements

- Node.js 18+
- pnpm 9+
- Go 1.21+ (desktop only)
- Wails v2 CLI (desktop only): `go install github.com/wailsapp/wails/v2/cmd/wails@latest`

### Install

```bash
pnpm install
```

### Web Dev Server

```bash
pnpm dev:web
# Open http://localhost:5173
```

### Desktop Dev Mode

```bash
pnpm dev:desktop
# Or inside packages/desktop: wails dev
```

### Authentication

**Option 1: Environment Variables (recommended)**
```bash
export ANTHROPIC_AUTH_TOKEN=your_token_here
export ANTHROPIC_BASE_URL=https://api.anthropic.com  # optional
```

**Option 2: Login via UI**

Click "Login with Claude Code" on the login page to complete OAuth.

## Project Structure

```
claude-code-ui/
├── packages/
│   ├── shared/          # Shared Vue components, composables, stores
│   ├── web/             # Web app (Vite SPA)
│   └── desktop/         # Desktop app (Wails v2)
│       ├── frontend/    # Desktop frontend (references shared)
│       ├── app/         # Go main app
│       └── internal/    # Go backend services
├── e2e/                 # Playwright E2E tests
└── .github/workflows/   # CI/CD pipelines
```

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Vue 3 + TypeScript + Vite |
| State | Pinia |
| Router | Vue Router |
| i18n | Vue I18n v9 |
| Editor | Monaco Editor |
| Markdown | marked + highlight.js |
| Desktop | Wails v2 (Go) |
| Unit Tests | Vitest + Vue Test Utils |
| E2E Tests | Playwright |

## Releases

Download from [Releases](https://github.com/your-username/claude-code-ui/releases):

- `claude-code-ui.app.zip` — macOS
- `claude-code-ui-windows-amd64.exe` — Windows
- `claude-code-ui-linux-amd64` — Linux

## Disclaimer

> **This is a personal developer project, for learning and personal use only.**
>
> This project is not affiliated with or endorsed by Anthropic. Claude Code is a trademark of Anthropic. Please comply with [Claude's Terms of Service](https://www.anthropic.com/legal/consumer-terms).
>
> This software is provided "as is" without warranty of any kind. Use at your own risk.

## License

[MIT License](LICENSE) © 2024 Personal Developer
