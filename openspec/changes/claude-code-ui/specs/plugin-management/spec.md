## ADDED Requirements

### Requirement: 插件列表展示
系统 SHALL 展示所有已安装和可用的 Claude Code 插件。

#### Scenario: 查看已安装插件
- **WHEN** 用户打开插件管理面板
- **THEN** 系统 SHALL 显示所有已安装插件的名称、版本、描述和启用状态

#### Scenario: 查看可用插件
- **WHEN** 用户切换到"可用插件"标签
- **THEN** 系统 SHALL 显示可安装的插件列表（从本地或已知源获取）

### Requirement: 启用/禁用插件
系统 SHALL 支持单独启用或禁用每个已安装的插件。

#### Scenario: 禁用插件
- **WHEN** 用户关闭某个插件的开关
- **THEN** 系统 SHALL 禁用该插件，下次对话时不加载

#### Scenario: 启用插件
- **WHEN** 用户打开某个已禁用插件的开关
- **THEN** 系统 SHALL 启用该插件，下次对话时加载

### Requirement: 插件配置
系统 SHALL 为支持配置的插件提供设置界面。

#### Scenario: 打开插件设置
- **WHEN** 用户点击支持配置的插件的"设置"图标
- **THEN** 系统 SHALL 显示该插件的配置表单

#### Scenario: 保存插件配置
- **WHEN** 用户修改并保存插件配置
- **THEN** 系统 SHALL 持久化保存配置更改

### Requirement: 卸载插件
系统 SHALL 支持卸载不需要的插件。

#### Scenario: 卸载插件
- **WHEN** 用户确认卸载某个插件
- **THEN** 系统 SHALL 移除该插件并从列表中删除
