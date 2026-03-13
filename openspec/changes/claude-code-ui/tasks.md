## 1. 项目基础架构搭建

- [x] 1.1 初始化 monorepo 结构（packages/shared、packages/web、packages/desktop）
- [x] 1.2 配置根目录 package.json（workspaces、scripts）和 pnpm/npm workspace
- [x] 1.3 初始化 packages/shared：Vue 3 + TypeScript + Vite lib 模式配置
- [x] 1.4 初始化 packages/web：Vite SPA，引用 shared
- [x] 1.5 初始化 packages/desktop：Wails v2 项目（Go + Vue frontend），引用 shared
- [x] 1.6 配置 ESLint + Prettier + TypeScript 全局代码规范
- [x] 1.7 配置 Vitest（单元/组件测试）和 Playwright（E2E 测试）
- [x] 1.8 搭建 CI 流水线（GitHub Actions：lint + test + build）
- [x] 1.9 创建 README.zh.md 和 README.md 多语言文档框架

## 2. 平台适配层（platform/）

- [x] 2.1 定义平台适配接口（platform.fs、platform.shell、platform.dialog）
- [x] 2.2 实现 Web 端平台适配（REST API + WebSocket）
- [x] 2.3 实现桌面端平台适配（Wails Go 绑定）
- [x] 2.4 编写平台适配层单元测试（mock 双端实现）

## 3. 主题系统（theme-system）

- [x] 3.1 定义 CSS 变量体系和 `data-theme` 切换机制
- [x] 3.2 实现 Dark Pro（默认）、Light Clean、Nord、Solarized Dark、Catppuccin 颜色主题
- [x] 3.3 实现 Classic、Compact、Zen 三种布局风格组件集
- [x] 3.4 实现 ThemeStore（Pinia）：主题选择、持久化、系统跟随
- [x] 3.5 实现主题选择器组件（含悬停实时预览）
- [x] 3.6 编写主题系统单元测试（主题切换、持久化、系统跟随）

## 4. 国际化（i18n）

- [x] 4.1 集成 Vue I18n v9，配置按需懒加载
- [x] 4.2 创建语言包：zh-CN、zh-TW、en-US、ja-JP、ko-KR
- [x] 4.3 实现 I18nStore（Pinia）：语言切换、持久化、系统语言检测
- [x] 4.4 实现语言注入中间件（在系统提示中附加语言指令）
- [x] 4.5 编写 i18n 单元测试（语言切换、懒加载、回退逻辑）

## 5. 认证系统（auth）

- [x] 5.1 实现环境变量认证检测（ANTHROPIC_AUTH_TOKEN + ANTHROPIC_BASE_URL）
- [x] 5.2 实现 AuthStore（Pinia）：认证状态管理、持久化、Token 失效处理
- [x] 5.3 实现登录页组件（LoginPage）和 `/login` OAuth 流程集成
- [x] 5.4 实现认证守卫（路由拦截：未认证跳转登录页）
- [x] 5.5 实现注销功能（清除认证信息 + 重定向）
- [x] 5.6 编写认证系统单元测试（环境变量检测、持久化、Token 失效）

## 6. 基础布局与导航

- [x] 6.1 实现应用主布局组件（AppLayout：侧边栏 + 主内容区 + 顶部栏）
- [x] 6.2 实现响应式侧边栏（可折叠、显示会话列表和导航菜单）
- [x] 6.3 实现顶部导航栏（项目信息、当前路径、操作按钮）
- [x] 6.4 配置 Vue Router（路由定义、懒加载、导航守卫）
- [x] 6.5 实现全局键盘快捷键（Ctrl+K 全局搜索、Ctrl+N 新建会话等）

## 7. 会话管理（session-management）

- [x] 7.1 设计会话数据模型（Session、Message 类型定义）
- [x] 7.2 实现 SessionStore（Pinia）：CRUD、排序、搜索、持久化
- [x] 7.3 实现会话列表组件（SessionList）：显示、排序、搜索过滤
- [x] 7.4 实现会话项组件（SessionItem）：标题编辑、右键菜单（删除、清空等）
- [x] 7.5 实现会话切换逻辑（保存/恢复上下文）
- [x] 7.6 编写会话管理单元测试（CRUD、持久化、排序）

## 8. 聊天界面（chat-interface）

- [x] 8.1 实现消息气泡组件（MessageBubble）：用户消息、AI 响应、时间戳
- [x] 8.2 集成 markdown-it 或 marked + highlight.js 实现 Markdown 渲染和语法高亮
- [x] 8.3 实现代码块组件（CodeBlock）：语法高亮、一键复制、语言标签
- [x] 8.4 实现流式消息渲染（SSE 逐 token 追加）
- [x] 8.5 实现消息输入框组件（MessageInput）：多行、Enter 发送、Shift+Enter 换行
- [x] 8.6 实现"停止生成"按钮和流式中断逻辑
- [x] 8.7 实现消息操作菜单（复制、重新生成）
- [x] 8.8 实现消息发送状态指示（发送中、成功、失败+重试）
- [x] 8.9 编写聊天组件单元测试（消息渲染、流式输出、状态管理）

## 9. Claude Code CLI 集成

- [x] 9.1 实现 Go 后端 ClaudeCodeService（spawn CLI 进程，管理生命周期）
- [x] 9.2 实现 StreamManager（Go）：读取 stdout 流，通过 Wails 事件推送前端
- [x] 9.3 实现 Web 端后台服务（Node/Go）：spawn 子进程 + SSE 推送
- [x] 9.4 实现前端 useClaudeCode composable：发送消息、接收流式响应、取消
- [x] 9.5 实现命令确认对话框（CommandConfirmDialog）：显示命令详情、允许/拒绝/加白名单
- [x] 9.6 编写 CLI 集成测试（进程启动、流式传输、取消）

## 10. 命令白名单（command-whitelist）

- [x] 10.1 实现 WhitelistStore（Pinia）：白名单 CRUD、持久化
- [x] 10.2 实现白名单管理界面（WhitelistSettings）
- [x] 10.3 实现白名单命令自动批准中间件（拦截确认请求）
- [x] 10.4 在命令确认对话框添加"允许并加入白名单"按钮
- [x] 10.5 编写白名单单元测试（自动批准、持久化、CRUD）

## 11. 富媒体输入（rich-input）

- [x] 11.1 实现剪贴板图片粘贴（监听 paste 事件，提取图片）
- [x] 11.2 实现图片预览组件（AttachmentPreview）：缩略图 + 删除按钮
- [x] 11.3 实现文件上传按钮和拖放上传（含大小验证）
- [x] 11.4 实现 URL 自动识别和链接样式块组件（LinkBlock）
- [x] 11.5 实现附件发送时的编码和传递（base64/文件路径）
- [x] 11.6 编写富媒体输入单元测试（粘贴、上传、链接识别）

## 12. 命令面板（command-palette）

- [x] 12.1 实现 CommandStore（Pinia）：自定义命令 CRUD、策略 CRUD、持久化
- [x] 12.2 实现命令面板组件（CommandPalette）：内置命令列表 + 自定义命令列表
- [x] 12.3 实现项目信息展示组件（ProjectInfo）：全路径 + 项目名
- [x] 12.4 实现策略模板管理界面（StrategyManager）
- [x] 12.5 实现点击命令直接发送逻辑（复用 useClaudeCode）
- [x] 12.6 编写命令面板单元测试（CRUD、发送、项目信息）

## 13. CLAUDE.md 编辑器（claude-md-editor）

- [x] 13.1 实现 CLAUDE.md 文件读取/写入（通过 platform.fs）
- [x] 13.2 集成 Monaco Editor（代码编辑器，支持 Markdown）
- [x] 13.3 实现分屏预览布局（左侧 Monaco + 右侧 Markdown 渲染）
- [x] 13.4 实现"让 Claude Code 编辑 CLAUDE.md"功能（自然语言指令 → Claude Code 执行）
- [x] 13.5 实现变更历史记录（带时间戳的版本快照）和恢复功能
- [x] 13.6 编写 CLAUDE.md 编辑器单元测试（读写、历史、自动保存）

## 14. MCP 管理（mcp-management）

- [x] 14.1 实现 McpStore（Pinia）：MCP 服务器 CRUD、持久化
- [x] 14.2 实现 MCP 服务器列表组件（McpList）：状态指示器（在线/离线/连接中）
- [x] 14.3 实现添加/编辑 MCP 服务器表单（McpForm）：含字段验证
- [x] 14.4 实现 MCP 连接状态检测（ping/health check）
- [x] 14.5 编写 MCP 管理单元测试（CRUD、状态切换、验证）

## 15. 插件管理（plugin-management）

- [x] 15.1 实现 PluginStore（Pinia）：插件状态管理、持久化
- [x] 15.2 实现插件列表组件（PluginList）：已安装 + 可用标签页
- [x] 15.3 实现插件启用/禁用切换和配置表单
- [x] 15.4 实现插件卸载功能（含确认）
- [x] 15.5 编写插件管理单元测试（状态切换、持久化、卸载）

## 16. 文件编辑器（file-editor）

- [x] 16.1 实现文件树组件（FileTree）：目录结构、展开/折叠（通过 platform.fs）
- [x] 16.2 集成 Monaco Editor 实现文件内容编辑（含语法高亮、多标签页）
- [x] 16.3 实现文件保存（Ctrl+S 快捷键 + 修改指示器）
- [x] 16.4 实现 Monaco Diff Editor（文件变更对比视图）
- [x] 16.5 实现大文件截断/分页处理（超过 1MB 显示警告）
- [x] 16.6 编写文件编辑器单元测试（读写、保存、diff）

## 17. 智能导航（smart-navigation）

- [x] 17.1 实现 NavigationStore（Pinia）：最近项目、最近会话、导航历史
- [x] 17.2 实现最近项目列表组件（RecentProjects）
- [x] 17.3 实现全局搜索组件（GlobalSearch）：Ctrl+K 唤起，分类搜索结果
- [x] 17.4 实现导航历史前进/后退（浏览器 History API 或自定义实现）
- [x] 17.5 编写智能导航单元测试（历史记录、搜索、项目切换）

## 18. 自动更新（auto-update）

- [x] 18.1 实现 GitHub Releases API 调用（获取最新版本和 Release Notes）
- [x] 18.2 实现版本比较逻辑（semver 比较）
- [x] 18.3 实现更新通知组件（UpdateBanner）：非侵入式顶部横幅
- [x] 18.4 实现"查看更新日志"弹窗（渲染 Release Notes Markdown）
- [x] 18.5 实现设置中的更新检测开关和手动检测按钮
- [x] 18.6 编写自动更新单元测试（版本比较、禁用开关）

## 19. 桌面应用（desktop-app）

- [x] 19.1 配置 Wails v2 项目（窗口大小、图标、应用名称）
- [x] 19.2 实现窗口大小/位置记忆和恢复（使用 Wails 配置 API）
- [x] 19.3 实现 macOS 原生菜单栏（文件、编辑、视图、帮助）
- [x] 19.4 配置多平台打包脚本（macOS .app、Windows .exe、Linux 二进制）
- [x] 19.5 配置 GitHub Actions 自动构建和发布到 GitHub Releases

## 20. 设置页面与收尾

- [x] 20.1 实现统一设置页面（Settings）：认证、主题、语言、更新、白名单等选项卡
- [x] 20.2 实现关于页面（About）：版本号、作者声明、开源协议
- [x] 20.3 实现错误边界组件（ErrorBoundary）：全局错误捕获和友好提示
- [x] 20.4 实现应用初始化流程（onMounted：认证检测 → 加载配置 → 恢复会话）
- [x] 20.5 完善 README.zh.md（功能说明、安装步骤、开发指南、个人开发者声明）
- [x] 20.6 完善 README.md（英文版）
- [x] 20.7 全面 E2E 测试（Playwright：核心用户旅程覆盖）
- [x] 20.8 性能优化（组件懒加载、虚拟滚动长会话列表）
