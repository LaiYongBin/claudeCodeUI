## ADDED Requirements

### Requirement: 最近项目快速访问
系统 SHALL 记录用户最近访问的项目，并提供快速导航入口。

#### Scenario: 显示最近项目
- **WHEN** 用户打开智能导航面板或主页
- **THEN** 系统 SHALL 显示最近访问的项目列表（最多 10 个），包含项目名和路径

#### Scenario: 一键切换项目
- **WHEN** 用户点击最近项目列表中的某个项目
- **THEN** 系统 SHALL 切换到该项目目录，并恢复该项目的最近会话

### Requirement: 最近会话快速访问
系统 SHALL 在导航面板提供跨项目的最近会话列表。

#### Scenario: 显示全局最近会话
- **WHEN** 用户查看最近会话列表
- **THEN** 系统 SHALL 显示所有项目下的最近会话（按时间倒序），包含会话标题和所属项目

#### Scenario: 跳转到最近会话
- **WHEN** 用户点击某个最近会话
- **THEN** 系统 SHALL 切换到对应项目并激活该会话

### Requirement: 全局搜索
系统 SHALL 提供全局搜索功能，支持搜索会话、项目和命令。

#### Scenario: 快捷键唤起搜索
- **WHEN** 用户按下 Ctrl/Cmd+K
- **THEN** 系统 SHALL 显示全局搜索框

#### Scenario: 搜索结果分类展示
- **WHEN** 用户输入搜索关键词
- **THEN** 系统 SHALL 实时显示按类别分组的搜索结果（会话、项目、命令）

### Requirement: 导航历史
系统 SHALL 记录导航历史，支持前进/后退操作。

#### Scenario: 后退操作
- **WHEN** 用户点击后退按钮或按 Alt+←
- **THEN** 系统 SHALL 返回上一个查看的会话或页面
