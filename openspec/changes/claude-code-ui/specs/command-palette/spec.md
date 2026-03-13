## ADDED Requirements

### Requirement: 用户自定义常用命令
系统 SHALL 支持用户添加、管理和使用自定义快捷命令。

#### Scenario: 添加自定义命令
- **WHEN** 用户点击"添加命令"并填写命令名称和内容后保存
- **THEN** 系统 SHALL 将该命令添加到常用命令列表

#### Scenario: 点击命令直接发送
- **WHEN** 用户点击命令面板中的某个自定义命令
- **THEN** 系统 SHALL 将该命令内容填入输入框并立即发送

### Requirement: Claude Code 内置命令快捷入口
系统 SHALL 展示 Claude Code 的常用内置命令（如 `/clear`、`/help`、`/compact` 等），支持点击直接发送。

#### Scenario: 显示内置命令列表
- **WHEN** 用户打开命令面板
- **THEN** 系统 SHALL 显示 Claude Code 常用内置命令列表（带描述）

#### Scenario: 点击内置命令发送
- **WHEN** 用户点击某个内置命令
- **THEN** 系统 SHALL 将该命令发送到当前会话

### Requirement: 当前项目信息展示
系统 SHALL 在命令面板或会话界面显示当前项目的路径和名称。

#### Scenario: 显示项目全路径
- **WHEN** 用户查看会话界面
- **THEN** 系统 SHALL 在界面显著位置显示当前项目的绝对路径

#### Scenario: 显示项目简名
- **WHEN** 用户查看会话界面
- **THEN** 系统 SHALL 以更醒目的方式单独展示项目目录名（最后一段路径）

### Requirement: 策略（Prompt 模板）管理
系统 SHALL 支持用户创建和使用 Prompt 模板策略，可快速应用到对话中。

#### Scenario: 创建策略模板
- **WHEN** 用户创建新策略并填写名称、描述和模板内容
- **THEN** 系统 SHALL 保存并显示在策略列表中

#### Scenario: 应用策略到对话
- **WHEN** 用户点击某个策略的"使用"按钮
- **THEN** 系统 SHALL 将策略内容预填至输入框，允许用户进一步修改后发送
