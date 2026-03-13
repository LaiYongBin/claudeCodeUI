## ADDED Requirements

### Requirement: 图片粘贴输入
系统 SHALL 支持用户直接从剪贴板粘贴图片到输入框。

#### Scenario: 粘贴图片显示预览
- **WHEN** 用户在输入框按下 Ctrl/Cmd+V 且剪贴板包含图片
- **THEN** 系统 SHALL 在输入框上方显示图片缩略图预览

#### Scenario: 删除已粘贴图片
- **WHEN** 用户点击图片预览上的删除按钮
- **THEN** 系统 SHALL 从待发送内容中移除该图片

### Requirement: 文件上传
系统 SHALL 支持用户上传文件（文本、代码文件等）作为消息附件。

#### Scenario: 点击上传文件
- **WHEN** 用户点击文件上传按钮并选择文件
- **THEN** 系统 SHALL 读取文件内容并作为消息上下文附件

#### Scenario: 拖放上传
- **WHEN** 用户将文件拖放到输入区域
- **THEN** 系统 SHALL 接受文件并显示文件名标签

#### Scenario: 文件大小限制
- **WHEN** 用户上传超过 10MB 的文件
- **THEN** 系统 SHALL 显示文件大小超限错误提示

### Requirement: 链接样式块
系统 SHALL 将消息中的 URL 渲染为可点击的样式块，而非纯文本链接。

#### Scenario: URL 自动识别
- **WHEN** 用户输入或粘贴包含 URL 的文本
- **THEN** 系统 SHALL 自动识别 URL 并转换为带图标的样式块

#### Scenario: 链接块点击行为
- **WHEN** 用户点击链接样式块
- **THEN** 系统 SHALL 在新窗口/标签页打开该链接

### Requirement: 附件预览
系统 SHALL 在发送消息前显示所有附件（图片、文件）的预览列表。

#### Scenario: 发送前预览附件
- **WHEN** 用户添加附件后准备发送
- **THEN** 系统 SHALL 在输入框上方以卡片形式展示所有待发附件

#### Scenario: 消息发送后附件显示
- **WHEN** 包含附件的消息发送成功
- **THEN** 系统 SHALL 在消息气泡中内联显示图片预览或文件名标签
