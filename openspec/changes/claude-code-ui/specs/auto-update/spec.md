## ADDED Requirements

### Requirement: GitHub Release 版本检测
系统 SHALL 在启动时和定期（每天）检查 GitHub Releases 是否有新版本。

#### Scenario: 启动时检测更新
- **WHEN** 用户启动应用
- **THEN** 系统 SHALL 在后台静默检测 GitHub Releases 的最新版本

#### Scenario: 发现新版本时通知
- **WHEN** 检测到比当前版本更新的 Release
- **THEN** 系统 SHALL 显示非侵入式通知（顶部横幅或角标），提示用户有新版本可用

#### Scenario: 无新版本时静默
- **WHEN** 当前版本是最新版本
- **THEN** 系统 SHALL 不显示任何提示，静默完成检测

### Requirement: 版本信息展示
系统 SHALL 显示当前版本号和新版本的更新日志。

#### Scenario: 查看更新日志
- **WHEN** 用户点击"查看更新详情"
- **THEN** 系统 SHALL 显示新版本的 Release Notes（从 GitHub API 获取）

#### Scenario: 当前版本号显示
- **WHEN** 用户查看关于页面或设置
- **THEN** 系统 SHALL 显示当前应用版本号

### Requirement: 一键跳转下载
系统 SHALL 提供跳转到 GitHub Release 页面的链接，用户手动下载新版本。

#### Scenario: 跳转到下载页
- **WHEN** 用户点击"下载新版本"按钮
- **THEN** 系统 SHALL 在浏览器中打开对应的 GitHub Release 页面

### Requirement: 更新检测可禁用
系统 SHALL 允许用户关闭自动更新检测。

#### Scenario: 禁用更新检测
- **WHEN** 用户在设置中关闭自动更新检测
- **THEN** 系统 SHALL 不再自动检测，但仍可手动触发检测
