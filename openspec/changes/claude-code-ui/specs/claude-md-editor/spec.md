## ADDED Requirements

### Requirement: 直接编辑 CLAUDE.md
系统 SHALL 提供内置编辑器，允许用户直接编辑全局 CLAUDE.md 文件内容。

#### Scenario: 打开 CLAUDE.md 编辑器
- **WHEN** 用户打开 CLAUDE.md 设置面板
- **THEN** 系统 SHALL 加载并显示当前 CLAUDE.md 文件内容于编辑器中

#### Scenario: 保存编辑内容
- **WHEN** 用户修改内容后点击保存
- **THEN** 系统 SHALL 将更改写入磁盘上的 CLAUDE.md 文件

#### Scenario: 文件不存在时创建
- **WHEN** 用户首次打开编辑器且 CLAUDE.md 不存在
- **THEN** 系统 SHALL 提供默认模板并允许用户创建文件

### Requirement: 通过 Claude Code 编辑 CLAUDE.md（推荐）
系统 SHALL 优先推荐用户通过自然语言描述让 Claude Code 自动编辑 CLAUDE.md。

#### Scenario: 让 Claude Code 编辑 CLAUDE.md
- **WHEN** 用户在 CLAUDE.md 面板描述想要的更改（如"添加代码规范：所有函数必须有注释"）
- **THEN** 系统 SHALL 将请求发送给 Claude Code，由其执行文件编辑

#### Scenario: Claude Code 编辑后刷新预览
- **WHEN** Claude Code 成功修改 CLAUDE.md
- **THEN** 系统 SHALL 自动刷新编辑器中的内容

### Requirement: CLAUDE.md 实时预览
系统 SHALL 提供 Markdown 预览，显示 CLAUDE.md 的渲染效果。

#### Scenario: 分屏预览
- **WHEN** 用户打开预览模式
- **THEN** 系统 SHALL 显示左侧编辑、右侧渲染预览的分屏布局

### Requirement: 变更历史
系统 SHALL 记录 CLAUDE.md 的修改历史，支持查看和恢复。

#### Scenario: 查看修改历史
- **WHEN** 用户点击"历史记录"
- **THEN** 系统 SHALL 显示带时间戳的修改记录列表

#### Scenario: 恢复历史版本
- **WHEN** 用户选择一条历史记录并确认恢复
- **THEN** 系统 SHALL 将 CLAUDE.md 恢复到该版本内容
