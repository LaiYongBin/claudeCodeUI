## ADDED Requirements

### Requirement: 文件树浏览
系统 SHALL 提供当前项目的文件树视图，支持展开/折叠目录。

#### Scenario: 打开文件树
- **WHEN** 用户打开文件编辑器面板
- **THEN** 系统 SHALL 显示当前项目目录的文件树结构

#### Scenario: 展开/折叠目录
- **WHEN** 用户点击目录节点
- **THEN** 系统 SHALL 展开或折叠该目录

### Requirement: 文件内容读取与显示
系统 SHALL 支持在界面内读取并显示文件内容，支持语法高亮。

#### Scenario: 打开文件
- **WHEN** 用户在文件树中双击某个文件
- **THEN** 系统 SHALL 读取文件内容并在编辑器中显示，应用对应语言的语法高亮

#### Scenario: 大文件处理
- **WHEN** 用户打开超过 1MB 的文件
- **THEN** 系统 SHALL 显示警告并提供分页或截断选项

### Requirement: 文件内容编辑
系统 SHALL 支持在界面内直接编辑文件内容（使用 Monaco Editor）。

#### Scenario: 编辑文件内容
- **WHEN** 用户在编辑器中修改文件内容
- **THEN** 系统 SHALL 标记文件为"已修改"（显示修改指示器）

#### Scenario: 多标签页编辑
- **WHEN** 用户打开多个文件
- **THEN** 系统 SHALL 以标签页形式管理，支持在多个文件间切换

### Requirement: 文件保存
系统 SHALL 支持保存编辑后的文件内容。

#### Scenario: 快捷键保存
- **WHEN** 用户按下 Ctrl/Cmd+S
- **THEN** 系统 SHALL 将当前文件内容保存到磁盘

#### Scenario: 保存成功提示
- **WHEN** 文件保存成功
- **THEN** 系统 SHALL 移除"已修改"指示器，显示短暂的成功提示

### Requirement: 文件 Diff 视图
系统 SHALL 支持查看文件的修改前后对比（diff）视图。

#### Scenario: 查看 Diff
- **WHEN** 用户点击"查看变更"按钮（仅在文件被修改时可用）
- **THEN** 系统 SHALL 显示 Monaco Diff Editor，对比原始内容和当前修改
