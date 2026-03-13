## ADDED Requirements

### Requirement: 创建新会话
系统 SHALL 支持用户创建新的 Claude Code 对话会话，每个会话独立维护上下文。

#### Scenario: 创建会话成功
- **WHEN** 用户点击"新建会话"按钮
- **THEN** 系统 SHALL 创建一个新的空白会话并自动切换到该会话

#### Scenario: 会话自动命名
- **WHEN** 新会话首条消息发送后
- **THEN** 系统 SHALL 根据消息内容自动生成会话标题（通过 Claude Code 生成摘要）

### Requirement: 切换会话
系统 SHALL 支持用户在多个会话间快速切换，保留每个会话的完整上下文。

#### Scenario: 切换会话时保留上下文
- **WHEN** 用户点击侧边栏中的另一个会话
- **THEN** 系统 SHALL 切换到该会话并恢复其完整的聊天记录和状态

### Requirement: 删除会话
系统 SHALL 支持删除单个会话，删除前需用户确认。

#### Scenario: 删除单个会话
- **WHEN** 用户右键点击会话并选择删除，然后确认
- **THEN** 系统 SHALL 删除该会话及其所有聊天记录

#### Scenario: 删除当前活跃会话
- **WHEN** 用户删除当前正在查看的会话
- **THEN** 系统 SHALL 自动切换到最近的其他会话，若无其他会话则显示空白页

### Requirement: 清空会话消息
系统 SHALL 支持清空会话内的所有消息，但保留会话本身。

#### Scenario: 清空会话消息
- **WHEN** 用户选择"清空消息"并确认
- **THEN** 系统 SHALL 清除该会话的所有消息记录，保留会话标题和设置

### Requirement: 会话 URL 持久化
系统 SHALL 将当前会话 ID 写入 URL 查询参数，刷新页面后恢复到同一会话。

#### Scenario: 会话 ID 写入 URL
- **WHEN** 用户切换会话或创建新会话
- **THEN** 系统 SHALL 将 URL 更新为 `/chat?s=<sessionId>`

#### Scenario: 刷新页面恢复会话
- **WHEN** 用户刷新页面，URL 中携带 `?s=<sessionId>`
- **THEN** 系统 SHALL 在加载完会话列表后自动激活对应会话，并强制拉取其最新消息

#### Scenario: 无 URL 参数时的回退
- **WHEN** URL 中无 `?s=` 参数但有上次活跃会话
- **THEN** 系统 SHALL 自动补全 URL 为 `/chat?s=<activeSessionId>`

> **实现注意（踩坑）**: URL 恢复逻辑必须放在 `App.vue` 的 `onMounted` 中，等
> `sessionStore.loadFromStorage()` 和 `sessionStore.loadFromServer()` 全部执行完毕后再
> 读取 URL 参数。若放在子组件（如 AppLayout）的 `onMounted` 中，因 Vue 3 子组件先于
> 父组件 mount，会导致 sessions 列表尚未加载时就尝试查找 sessionId，必然失败。

---

### Requirement: 会话操作时间记录
系统 SHALL 记录每个会话的最后操作时间（`lastActiveAt`），用于精确排序。

#### Scenario: 切换会话时更新操作时间
- **WHEN** 用户切换到某个会话
- **THEN** 该会话的 `lastActiveAt` SHALL 更新为当前时间戳并持久化

### Requirement: 会话列表展示
系统 SHALL 在侧边栏展示所有会话列表，按最近活跃时间倒序排列。

#### Scenario: 会话列表排序
- **WHEN** 用户发送消息到某个会话
- **THEN** 该会话 SHALL 移动到会话列表顶部

#### Scenario: 排序算法
- **WHEN** 计算会话排序权重
- **THEN** 系统 SHALL 取 `Math.max(updatedAt, createdAt, lastActiveAt)` 三者中的最大值
  进行降序排列，保证无论哪个字段最新都能正确置顶

> **注意**: 不使用空值回退（`??`）逻辑，而是取三个值的最大值，避免因字段缺失导致
> 排序异常。

#### Scenario: 会话搜索
- **WHEN** 用户在会话列表搜索框输入关键词
- **THEN** 系统 SHALL 过滤显示标题包含该关键词的会话

### Requirement: 会话持久化
系统 SHALL 将所有会话数据持久化存储，重启后可恢复。

#### Scenario: 重启后恢复会话
- **WHEN** 用户重新打开应用
- **THEN** 系统 SHALL 恢复所有之前的会话记录，并自动打开最近的会话

### Requirement: 会话消息按需加载
系统 SHALL 在切换会话时始终强制从服务端重新拉取最新消息，不使用本地缓存。

#### Scenario: 切换会话时强制拉取消息
- **WHEN** 用户点击侧边栏中的某个会话（包括已访问过的）
- **THEN** 系统 SHALL 强制调用 `/api/sessions/{id}/messages` 获取最新消息

> **注意**: `loadSessionMessages` 默认有"已有消息则跳过"的优化，切换会话时需传
> `force=true` 绕过该缓存逻辑，确保每次都能获取最新状态。
