## ADDED Requirements

### Requirement: 流式消息输出
系统 SHALL 支持 Claude Code 的流式响应，消息内容实时逐字渲染，不等待完整响应。

#### Scenario: 流式内容实时显示
- **WHEN** Claude Code 开始返回响应
- **THEN** 系统 SHALL 实时渲染每个 token，用户可看到文字逐步出现

#### Scenario: 流式响应中断处理
- **WHEN** 用户点击"停止生成"按钮
- **THEN** 系统 SHALL 立即中断流式传输，保留已输出的内容

### Requirement: 消息时间戳
系统 SHALL 为每条消息显示发送/接收时间戳。

#### Scenario: 消息时间显示
- **WHEN** 用户发送消息或 Claude 响应完成
- **THEN** 每条消息 SHALL 显示精确到分钟的时间戳

#### Scenario: 时间戳格式
- **WHEN** 消息是今天的
- **THEN** 时间戳 SHALL 只显示时间（如 14:32）；非今天的消息显示日期和时间

### Requirement: Markdown 渲染
系统 SHALL 支持完整的 Markdown 渲染，包括代码块、表格、列表等。

#### Scenario: 代码块语法高亮
- **WHEN** Claude 响应中包含代码块
- **THEN** 系统 SHALL 根据语言标识应用对应的语法高亮

#### Scenario: 代码块复制功能
- **WHEN** 用户悬停在代码块上
- **THEN** 系统 SHALL 显示"复制"按钮，点击后将代码内容复制到剪贴板

### Requirement: 消息发送
系统 SHALL 支持用户通过文本输入框发送消息，支持多行输入。

#### Scenario: Enter 键发送
- **WHEN** 用户在输入框按下 Enter 键（非 Shift+Enter）
- **THEN** 系统 SHALL 发送当前输入内容

#### Scenario: Shift+Enter 换行
- **WHEN** 用户按下 Shift+Enter
- **THEN** 系统 SHALL 在输入框插入换行符，不发送消息

#### Scenario: 空消息不发送
- **WHEN** 用户尝试发送空内容
- **THEN** 系统 SHALL 不发送消息，保持输入框焦点

### Requirement: 工具调用过程展示
系统 SHALL 隐藏 Claude API 内部格式的 tool_use / tool_result 消息块，改用可折叠的"查看过程"面板展示工具调用详情。

#### Scenario: 隐藏空白 assistant 消息
- **WHEN** assistant 消息内容全为 tool_use/tool_result 类型（无 text 内容且无工具调用记录）
- **THEN** 该消息气泡 SHALL 不渲染，避免出现空白占位

#### Scenario: 隐藏 user 角色的工具结果消息
- **WHEN** user 角色的消息内容仅包含 tool_result 或 tool_use 类型（Claude API 内部格式）
- **THEN** 该消息 SHALL 不渲染（只有 text / image / file 类型才对用户可见）

> **实现注意（踩坑）**: `shouldRender` computed 中引用了 `hasToolCalls`，而后者依赖
> `toolCalls` computed。在 Vue 3 中，`const` 声明的 computed 存在暂时性死区（TDZ），
> 必须保证声明顺序：`textContent` → `toolCalls` → `hasToolCalls` → `shouldRender`，
> 否则运行时会报 `Cannot access 'hasToolCalls' before initialization` 错误。

#### Scenario: 流式过程进度指示器
- **WHEN** assistant 正在 streaming 且尚无 text 内容输出时
- **THEN** 系统 SHALL 显示三点弹跳动画，并展示：
  - 当前正在执行的工具名称（如"正在执行：Bash"）或"正在思考..."
  - 已完成的步骤数
  - 已用时间（精确到 0.1s，超过 60s 显示 `Xm Ys` 格式）

#### Scenario: 查看过程折叠面板
- **WHEN** 消息有工具调用记录且（已有文本内容 OR 流式已结束）
- **THEN** 系统 SHALL 显示"查看过程（N 步）"按钮，点击展开/折叠工具调用列表
- **AND** 每个工具调用条目显示：序号、工具名称、耗时、状态图标（成功✓/失败✗/进行中旋转）

> **实现注意**: `Array.prototype.findLast` 在 Wails 内嵌 WebView 等较旧运行时中不可用，
> 应改用手动倒序 for 循环替代：
> ```typescript
> for (let i = arr.length - 1; i >= 0; i--) {
>   if (arr[i].endTime === undefined) return arr[i]
> }
> ```

### Requirement: 消息状态指示
系统 SHALL 显示消息的发送状态（发送中、成功、失败）。

#### Scenario: 消息发送中状态
- **WHEN** 消息正在发送或等待响应
- **THEN** 系统 SHALL 显示加载动画指示器

#### Scenario: 消息发送失败
- **WHEN** 消息发送失败（网络错误或 API 错误）
- **THEN** 系统 SHALL 显示错误提示和重试按钮

### Requirement: 消息操作菜单
系统 SHALL 为每条消息提供操作菜单（复制、重新生成等）。

#### Scenario: 复制消息内容
- **WHEN** 用户点击消息的复制按钮
- **THEN** 系统 SHALL 将消息原始 Markdown 内容复制到剪贴板

#### Scenario: 重新生成响应
- **WHEN** 用户点击"重新生成"
- **THEN** 系统 SHALL 删除最后一条 Claude 响应并重新发送上一条用户消息
