## ADDED Requirements

### Requirement: 多语言界面
系统 SHALL 支持多语言界面切换，所有 UI 文本使用选定语言显示。

#### Scenario: 切换界面语言
- **WHEN** 用户在设置中选择界面语言
- **THEN** 系统 SHALL 立即切换所有 UI 文本到选定语言，无需重启

#### Scenario: 内置语言列表
- **WHEN** 用户打开语言设置
- **THEN** 系统 SHALL 提供至少以下语言：简体中文、繁體中文、English、日本語、한국어

#### Scenario: 默认语言跟随系统
- **WHEN** 用户首次启动应用
- **THEN** 系统 SHALL 检测操作系统语言并设为默认语言，若不支持则回退到英语

### Requirement: Claude Code 输出语言一致性
系统 SHALL 在发送请求时自动注入语言指令，确保 Claude Code 的描述性输出与界面语言一致。

#### Scenario: 注入语言指令
- **WHEN** 用户发送消息时界面语言为简体中文
- **THEN** 系统 SHALL 在系统提示中附加语言指令，要求 Claude Code 以中文响应

#### Scenario: 语言切换后立即生效
- **WHEN** 用户切换界面语言后发送下一条消息
- **THEN** Claude Code 的响应 SHALL 使用新的语言

### Requirement: 语言包懒加载
系统 SHALL 按需加载语言包，减少初始加载体积。

#### Scenario: 切换语言时加载语言包
- **WHEN** 用户首次选择一种新语言
- **THEN** 系统 SHALL 异步加载该语言包，加载期间显示加载指示器

### Requirement: 语言偏好持久化
系统 SHALL 持久化保存用户的语言偏好。

#### Scenario: 重启后恢复语言设置
- **WHEN** 用户重启应用
- **THEN** 系统 SHALL 自动加载上次选择的语言
