## ADDED Requirements

### Requirement: 白名单管理界面
系统 SHALL 提供命令白名单管理界面，允许用户查看、添加和删除白名单命令。

#### Scenario: 查看白名单列表
- **WHEN** 用户打开命令白名单设置面板
- **THEN** 系统 SHALL 显示所有已加入白名单的命令列表

#### Scenario: 手动添加白名单命令
- **WHEN** 用户在白名单设置中手动输入命令模式并确认
- **THEN** 系统 SHALL 将该命令模式添加到白名单

#### Scenario: 从白名单删除命令
- **WHEN** 用户点击某个白名单条目的删除按钮
- **THEN** 系统 SHALL 从白名单中移除该命令，后续该命令将重新触发确认

### Requirement: 白名单自动跳过确认
系统 SHALL 对白名单中的命令自动批准执行，无需用户每次确认。

#### Scenario: 白名单命令自动执行
- **WHEN** Claude Code 请求执行一个在白名单中的命令
- **THEN** 系统 SHALL 自动批准，不显示确认对话框

#### Scenario: 非白名单命令仍需确认
- **WHEN** Claude Code 请求执行一个不在白名单中的命令
- **THEN** 系统 SHALL 显示确认对话框，包含命令详情

### Requirement: 允许并加入白名单
系统 SHALL 在命令确认对话框提供"允许并加入白名单"选项。

#### Scenario: 允许并添加到白名单
- **WHEN** 用户在确认对话框点击"允许并加入白名单"
- **THEN** 系统 SHALL 执行该命令并将其模式加入白名单，后续自动执行

#### Scenario: 仅允许一次
- **WHEN** 用户在确认对话框点击"仅此一次允许"
- **THEN** 系统 SHALL 执行该命令但不添加到白名单

### Requirement: 白名单持久化
系统 SHALL 将白名单数据持久化存储，重启后仍然有效。

#### Scenario: 重启后白名单保留
- **WHEN** 用户重新启动应用
- **THEN** 系统 SHALL 加载之前配置的白名单，自动跳过白名单命令的确认
