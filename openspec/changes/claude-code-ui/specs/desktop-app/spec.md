## ADDED Requirements

### Requirement: Wails 桌面应用封装
系统 SHALL 使用 Wails v2 将 Vue 3 前端封装为原生桌面应用，支持 macOS、Windows 和 Linux。

#### Scenario: 桌面应用启动
- **WHEN** 用户双击桌面应用图标
- **THEN** 系统 SHALL 在 3 秒内打开应用窗口，加载主界面

#### Scenario: 跨平台打包
- **WHEN** 执行 `wails build` 命令
- **THEN** 构建系统 SHALL 生成对应平台的可执行文件（macOS .app、Windows .exe、Linux 二进制）

> **构建注意事项（踩坑）**
>
> **1. macOS 26 Tahoe beta 上 `wails build` 卡死在 "Generating bindings"**
>
> 根本原因：Wails v2 在 binding 生成阶段会编译一个临时二进制到 `/tmp/wailsbindings` 并
> 直接执行。macOS 26 Tahoe beta 的 dyld 验证层会阻止 `/tmp` 下未签名二进制的执行，进程
> 卡在 `_dyld_start` 无法完成。即使是最简单的 `go build -o /tmp/test && /tmp/test` 也
> 会同样卡死。
>
> **解决方案**: 使用 `-skipbindings` 标志跳过 binding 生成（前提是 `frontend/wailsjs/`
> 目录下已存在绑定文件）：
> ```bash
> ~/go/bin/wails build -skipbindings
> ```
>
> **2. Frontend 构建卡死在 `vue-tsc --noEmit`**
>
> 根本原因：`vue-tsc` 对 pnpm workspace monorepo 中的 `@claude-code-ui/shared` 包进行
> 类型检查时极慢甚至卡死。
>
> **解决方案**: 修改 `packages/desktop/frontend/package.json` 的 build 脚本，去掉
> `vue-tsc` 步骤：
> ```json
> "build": "vite build"
> ```
> （原来是 `"vue-tsc --noEmit && vite build"`）

### Requirement: Go 后端系统 API 桥接
系统 SHALL 通过 Wails Go 后端提供 Web 端无法直接访问的系统级 API。

#### Scenario: 本地文件系统访问
- **WHEN** 前端调用文件读取接口
- **THEN** Go 后端 SHALL 通过 Wails 绑定执行实际的文件 I/O 操作

#### Scenario: 子进程调用 Claude Code CLI
- **WHEN** 前端发起对话请求
- **THEN** Go 后端 SHALL spawn `claude` CLI 子进程，管理进程生命周期并流式传输输出

### Requirement: Web/桌面代码共享
系统 SHALL 最大化 Web 端和桌面端的代码复用，桌面端 frontend/ 与 Web 端共享 Vue 组件。

#### Scenario: 组件复用
- **WHEN** 开发新 UI 组件
- **THEN** 该组件 SHALL 在 `packages/shared` 中实现，Web 端和桌面端均可引用

#### Scenario: 平台 API 差异隔离
- **WHEN** 功能需要访问平台特定 API（文件系统、进程等）
- **THEN** 代码 SHALL 通过 `platform/` 适配层调用，不直接耦合平台实现

### Requirement: 应用窗口管理
系统 SHALL 提供基本的窗口管理功能（最小化、最大化、关闭，桌面端特有）。

#### Scenario: 记住窗口大小和位置
- **WHEN** 用户调整窗口大小或移动窗口后关闭
- **THEN** 下次启动时 SHALL 恢复上次的窗口大小和位置

### Requirement: 桌面端原生菜单
系统 SHALL 在 macOS 提供原生菜单栏，在 Windows/Linux 提供应用菜单。

#### Scenario: macOS 菜单栏
- **WHEN** 用户在 macOS 使用桌面端
- **THEN** 系统 SHALL 提供标准的 macOS 菜单栏（文件、编辑、视图、帮助等）
