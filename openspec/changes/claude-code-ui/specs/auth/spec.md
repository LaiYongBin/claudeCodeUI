## ADDED Requirements

### Requirement: 环境变量认证
系统 SHALL 在启动时检测环境变量 `ANTHROPIC_AUTH_TOKEN` 和可选的 `ANTHROPIC_BASE_URL`，若存在则自动完成认证，无需用户手动登录。

#### Scenario: 环境变量存在时自动认证
- **WHEN** 用户启动应用且系统检测到 `ANTHROPIC_AUTH_TOKEN` 环境变量
- **THEN** 系统 SHALL 使用该 token 完成认证，直接进入主界面，不显示登录页

#### Scenario: 使用自定义 Base URL
- **WHEN** 用户同时设置了 `ANTHROPIC_BASE_URL` 和 `ANTHROPIC_AUTH_TOKEN`
- **THEN** 系统 SHALL 使用自定义 base URL 发起 API 请求

#### Scenario: 环境变量缺失时引导登录
- **WHEN** 用户启动应用且未检测到 `ANTHROPIC_AUTH_TOKEN`
- **THEN** 系统 SHALL 显示登录引导页面，提供 `/login` 登录入口

### Requirement: OAuth 登录绑定
系统 SHALL 支持通过 `/login` 命令触发 Claude Code 官方 OAuth 登录流程，完成账号绑定。

#### Scenario: 触发登录流程
- **WHEN** 用户点击登录按钮或输入 `/login` 命令
- **THEN** 系统 SHALL 调用 Claude Code CLI 的登录命令，并显示进度状态

#### Scenario: 登录成功后跳转
- **WHEN** OAuth 登录流程成功完成
- **THEN** 系统 SHALL 保存认证信息并自动跳转至主界面

#### Scenario: 登录失败提示
- **WHEN** OAuth 登录流程失败或超时
- **THEN** 系统 SHALL 显示错误信息，并提供重试入口

### Requirement: 认证状态持久化
系统 SHALL 将认证状态持久化（Web 端用 localStorage，桌面端用本地配置文件），重启后无需重新登录。

#### Scenario: 重启后自动恢复认证
- **WHEN** 用户重新打开应用且存在有效的持久化认证信息
- **THEN** 系统 SHALL 直接进入主界面，不显示登录页

#### Scenario: Token 失效时重新认证
- **WHEN** API 请求返回 401 未授权错误
- **THEN** 系统 SHALL 清除本地认证信息并引导用户重新登录

### Requirement: 注销功能
系统 SHALL 提供注销功能，清除所有认证信息。

#### Scenario: 用户主动注销
- **WHEN** 用户点击注销按钮并确认
- **THEN** 系统 SHALL 清除所有本地认证信息并跳转至登录页
