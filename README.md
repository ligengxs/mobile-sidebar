# mobile-sidebar

DeepSeek Harness Web UI 插件：让左侧边栏收起后不占屏幕空间，并优化手机端侧边栏与设置页的使用体验。

A DeepSeek Harness Web UI plugin that frees screen space when you collapse the left sidebar and improves the sidebar and Settings experience on mobile.

## 功能

- **完全收起**：收起左侧边栏后隐藏图标栏且不占空间，展开与收起的滑动动画与右侧边栏一致。
- **单一展开入口**：展开时在侧边栏顶部切换；收起后在页面左上角显示唯一展开按钮，覆盖对话页与无对话头部的面板（如「插件」「自动化任务」）。
- **手机端抽屉（`<768px`）**：左侧边栏以与页面同宽的覆盖抽屉滑入，不挤压正文；支持按 `Esc` 收起。
- **手机端「设置」适配（`<768px`）**：将「设置」弹层切换为全屏单列布局，左侧分组导航转为顶部横向滚动标签栏。
- **品牌区可配置**：网页端默认隐藏侧边栏顶部品牌区，macOS / Windows 桌面端默认保留，可在插件详情页切换。

## 安装

### 方式一：在「插件」页面安装（推荐）

前提：本机可访问 GitHub。

1. 在左侧边栏打开「插件」，点击「添加插件」。
2. 在「包名或地址」中输入 `github:ligengxs/mobile-sidebar`，点击「安装」。
3. 安装完成后刷新页面（`F5`），插件即生效。

### 方式二：通过命令行安装

前提：本机可访问 GitHub，且已安装 `dsh` 命令行工具。

1. 在终端运行以下命令将插件添加到 `web` profile：

   ```bash
   dsh plugin --profile web add github:ligengxs/mobile-sidebar
   ```

2. 在「插件」页面启用 `mobile-sidebar`，刷新页面（`F5`）后插件生效。

### 方式三：从本地目录安装

1. 克隆仓库到本地：

   ```bash
   git clone https://github.com/ligengxs/mobile-sidebar.git
   ```

2. 在「插件 → 添加插件」中输入克隆后的本地目录路径并点击「安装」，完成后刷新页面（`F5`）生效。

## 使用与配置

- **展开与收起**：展开时点击侧边栏顶部的切换按钮；收起后点击页面左上角的展开按钮。
- **手机端自动收起**：在抽屉中点选会话、搜索结果、新建会话、面板入口或打开「设置」时，抽屉自动收起；折叠文件夹、使用行内菜单、重命名、归档或输入搜索时，抽屉保持打开。
- **配置品牌区显示**：进入「插件 → 移动端适配」，在「侧边栏品牌区」中选择 `自动（仅网页端隐藏）`、`始终隐藏` 或 `保留品牌区`，修改立即生效。

## 开发者文档

已在 DSH `0.2.1-rc.5` 的 Web UI 上验证。

项目结构、详细交互与布局规格、宿主 DOM/槽位兼容性契约及本地调试流程，见 [开发者文档](docs/development.md)。

## License

[MIT](LICENSE)
