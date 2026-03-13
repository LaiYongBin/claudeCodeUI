## ADDED Requirements

### Requirement: 多颜色主题
系统 SHALL 提供多种颜色主题选项，默认为暗黑主题。

#### Scenario: 默认暗黑主题
- **WHEN** 用户首次启动应用
- **THEN** 系统 SHALL 默认应用暗黑主题（Dark Pro）

#### Scenario: 切换颜色主题
- **WHEN** 用户在设置中选择不同的颜色主题
- **THEN** 系统 SHALL 立即应用所选主题，无需重启

#### Scenario: 内置主题列表
- **WHEN** 用户打开主题选择器
- **THEN** 系统 SHALL 提供至少以下主题：Dark Pro（默认）、Light Clean、Nord、Solarized Dark、Catppuccin

### Requirement: 多组件风格（布局主题）
系统 SHALL 支持切换不同的布局风格，改变整体界面结构和组件样式。

#### Scenario: 切换布局风格
- **WHEN** 用户在设置中切换布局风格
- **THEN** 系统 SHALL 应用新布局，包括侧边栏位置、组件间距、圆角等整体风格变化

#### Scenario: 内置布局风格列表
- **WHEN** 用户打开布局风格选择器
- **THEN** 系统 SHALL 提供至少以下风格：Classic（经典侧边栏）、Compact（紧凑型）、Zen（专注模式，最小化 UI）

### Requirement: 主题实时预览
系统 SHALL 在选择主题时提供实时预览效果。

#### Scenario: 悬停预览主题
- **WHEN** 用户在主题列表中悬停某个选项
- **THEN** 系统 SHALL 临时预览该主题效果，鼠标移开后恢复

### Requirement: 主题持久化
系统 SHALL 持久化保存用户的主题偏好，重启后保持一致。

#### Scenario: 重启后恢复主题
- **WHEN** 用户重启应用
- **THEN** 系统 SHALL 自动应用上次选择的主题和布局风格

### Requirement: 跟随系统主题
系统 SHALL 支持跟随操作系统的暗色/亮色模式设置。

#### Scenario: 自动切换主题
- **WHEN** 用户启用"跟随系统"选项且系统切换暗色/亮色模式
- **THEN** 系统 SHALL 自动切换对应的应用主题
