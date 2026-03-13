## ADDED Requirements

### Requirement: MCP 服务器列表管理
系统 SHALL 显示所有已配置的 MCP 服务器，并支持启用/禁用切换。

#### Scenario: 查看 MCP 服务器列表
- **WHEN** 用户打开 MCP 管理面板
- **THEN** 系统 SHALL 显示所有已配置的 MCP 服务器名称、状态和描述

#### Scenario: 启用/禁用 MCP 服务器
- **WHEN** 用户切换某个 MCP 服务器的开关
- **THEN** 系统 SHALL 更新该服务器的启用状态并在下次对话中生效

### Requirement: 添加 MCP 服务器
系统 SHALL 支持用户添加新的 MCP 服务器配置。

#### Scenario: 添加新 MCP 服务器
- **WHEN** 用户填写 MCP 服务器名称、命令/URL 和参数后提交
- **THEN** 系统 SHALL 保存配置并显示在服务器列表中

#### Scenario: 添加时验证配置
- **WHEN** 用户提交不完整的 MCP 服务器配置
- **THEN** 系统 SHALL 显示字段验证错误提示

### Requirement: 编辑 MCP 服务器
系统 SHALL 支持编辑现有 MCP 服务器的配置。

#### Scenario: 编辑服务器配置
- **WHEN** 用户点击某个 MCP 服务器的编辑按钮
- **THEN** 系统 SHALL 打开编辑表单，预填当前配置

#### Scenario: 保存编辑后更新列表
- **WHEN** 用户保存编辑后的 MCP 服务器配置
- **THEN** 系统 SHALL 更新列表中的显示信息

### Requirement: 删除 MCP 服务器
系统 SHALL 支持删除不再需要的 MCP 服务器配置。

#### Scenario: 删除 MCP 服务器
- **WHEN** 用户确认删除某个 MCP 服务器
- **THEN** 系统 SHALL 从列表和配置文件中移除该服务器

### Requirement: MCP 连接状态显示
系统 SHALL 实时显示各 MCP 服务器的连接状态（在线/离线/错误）。

#### Scenario: 显示连接状态
- **WHEN** 用户查看 MCP 管理面板
- **THEN** 每个服务器旁 SHALL 显示彩色状态指示器（绿色=在线，红色=离线，黄色=连接中）
