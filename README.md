# mobile-sidebar

DeepSeek Harness Web UI 插件：左侧边栏收起时完全隐藏、动画与右侧栏同构，在手机布局下变成滑入式抽屉，并将「设置」弹层重排为全宽单列布局。

A DeepSeek Harness Web UI plugin: the left sidebar collapses to zero width with a glide that matches the right dock, becomes a slide-in drawer on the mobile layout, and adapts the Settings modal into a full-width mobile layout.

## 功能 / Features

| 桌面端 (≥768px) | 手机端 (<768px) |
|---|---|
| 收起时完全隐藏 56px 图标栏，不占用任何空间 | 收起时同样完全隐藏，不占空间 |
| 展开/收起为与右侧侧边栏同构的轨道滑动动画 | 展开为与主框架同宽（`100%`）的滑入式覆盖层，**不挤压会话区**（与右侧栏 `<768px` 断点完全对齐） |
| 展开宽度保持原有 264–420px 轨道 | 点击会话、搜索结果、新建会话、任意面板入口（含重复点击当前面板）或打开「设置」弹层后抽屉自动收起 |
| 同一时刻只显示一个切换按钮（侧栏顶部 / 会话头部 / 无对话头部时的框架浮层），展开/收起零跳变 | 同一时刻只显示一个切换按钮，支持 `Esc` 收起、`inert`/焦点管理与 44×44 触控热区 |
| 「设置」弹层保持原有居中双栏（左侧 188px 导航 + 右侧内容） | 「设置」弹层切换为全屏单列布局：顶部合并标题/操作/关闭（44×44 热区），左侧导航转为横向滚动标签栏，正文占满全宽 |

其他细节 / Details:

- **品牌区可配置**：默认在网页端隐藏侧边栏品牌图标与文字，在 macOS / Windows 标题栏桌面端自动保留；也可在插件管理的 `mobile-sidebar` 详情页切换为「自动 / 始终隐藏 / 保留品牌区」。网页端隐藏品牌区时，「收起侧边栏」按钮与「新会话」合并为紧凑单行并保持垂直居中对齐（窄宽下自动隐藏「新会话」悬浮快捷键避免文字裁切，拖宽后恢复）；保留品牌区时顶行收紧至单行流高，与品牌齐平并消除多余空隙；桌面端手动选择「始终隐藏」时亦同步收回空品牌行占位。
- **无对话头部兜底与避让**：收起后如果当前主视图没有对话头部（如「插件管理」「自动化任务」等），重新展开按钮由框架浮层提供，中心列自动预留 48px 顶带避免遮挡标题与内容；「设置」本身以全屏遮罩弹层（Modal）打开，其背后的主视图仍保留原有头部或兜底按钮。右侧栏全屏时所有展开按钮隐藏且与左抽屉互斥，防止在全屏右侧栏下方静默展开。
- **手机端抽屉交互**：打开抽屉后，点击会话行、搜索结果行、侧栏或工作区「新会话」按钮、可见品牌区新建会话按钮、面板入口（含重复点击当前已激活面板）或打开「设置」弹层都会自动收起抽屉；文件夹展开/收起、行内「更多」菜单、重命名、归档当前会话、搜索框输入以及后台异步选区同步不会误收起抽屉。按 `Esc`（且抽屉内无打开菜单/弹窗或聚焦输入框时）可关闭抽屉并将焦点还原至展开按钮。
- **手机端设置适配（`<768px`）**：通过纯结构 CSS Grid 重排 `[role="dialog"][data-shortcut-modal="settings"]`（不改写 React DOM 节点），消除固定 188px 左侧导航与外边距对右侧内容列的挤占；顶部同行展示标题、不折行快捷操作与 44×44 关闭按钮（兼容 Windows 标题栏、macOS 非全屏顶部避让及安全区四周留白），其下为单行横向可滚动分区标签栏（溢出时自动显示左右渐隐提示，打开、切换分区或横竖屏旋转时以容器局部 `scrollTo` 滚动当前标签入视口），正文区域全宽纵向滚动，同时收回通用设置项桌面端 48px 右内边距、将「外观」三选项改为单行三等分紧凑卡片、纵向堆叠字体输入框、为内置插件次级标签栏（排除带滑块的 `SegmentedControl`/`Tabs` 原语）启用横向滚动、支持插件分组标题换行，并在 `<520px` 窄屏下将模型编辑行转为两行排布。
- **无障碍与动效**：使用宿主 `Tooltip` 提示组件（支持快捷键 keycap 并在缺少 primitives 时降级为原生 `title`），收起态与抽屉展开态同步维护 `inert` / `aria-hidden`，尊重 `prefers-reduced-motion`。

## 安装 / Install

在 DSH 的 Web profile 中安装（需要能访问 GitHub）：

```bash
dsh plugin --profile web add github:ligengxs/mobile-sidebar
```

然后在 Plugin Manager 中启用该 bundle（或在同一界面用 spec `github:ligengxs/mobile-sidebar` 安装，它会同时完成安装与启用）。

也可以克隆仓库后按目录安装：

```bash
git clone https://github.com/ligengxs/mobile-sidebar.git
# Plugin Manager → 从目录安装 → 选择 clone 出来的目录
```

安装后刷新页面（F5）生效。

## 使用 / Usage

- 侧边栏展开时，切换按钮在隐藏品牌区模式下位于顶部「新会话」左侧同一行（保留品牌区时位于品牌行最左侧）；完全收起后，有对话头部时按钮出现在会话头部（左上角），没有对话头部时由框架浮层在同一位置提供，三者保持同一像素坐标对齐。
- 手机端：侧边栏为覆盖层，点任一会话即收起，对话占满屏幕。

## 兼容性 / Compatibility

插件依赖官方 AppFrame 发布的 `data-sidebar-collapsed` / `data-rightbar-collapsed` / `data-rightbar-fullscreen` 属性、`sidebar` / `conversation.header.leading` / `shell.overlay` / `plugins.bundle.config` 槽位、`ctx.layout.panelInfo` 面板选择记录、侧栏根节点的品牌拖拽行及紧邻其后的「新会话」按钮结构（`div[data-window-drag] + button`，依赖其 `38px` 高度与内建 `inline-size` 容器快捷键子节点），以及设置弹层的 `[role="dialog"][data-shortcut-modal="settings"]` 标记与内部结构（`> nav` / `> nav + div`、`aria-current="true"`、`settings.general.item` 及其 `button[aria-pressed]` 外观选项组、`settings.plugins.tab`、`settings.models.provider-card` 及无内建滑块的 `[role="tablist"]`；`ctx.shortcuts` 与 `@deepseek-ai/dsh-client-ui-primitives` 的 `Tooltip` 均为可选增强，缺失时自动降级）。已在 DSH `0.2.1-rc.5` 的 Web UI 上验证；官方结构变动时需要同步调整选择器。

The plugin relies on the shipped AppFrame attributes (`data-sidebar-collapsed`, `data-rightbar-collapsed`, `data-rightbar-fullscreen`), the `sidebar`, `conversation.header.leading`, `shell.overlay`, and `plugins.bundle.config` slots, the `ctx.layout.panelInfo` panel-selection record, the brand drag row and its adjacent New Session button (`div[data-window-drag] + button`, including its 38px height and built-in `inline-size` shortcut children) as structural anchors of the sidebar root, and the Settings modal marker (`[role="dialog"][data-shortcut-modal="settings"]`) plus its internal structural landmarks (`> nav` / `> nav + div`, `aria-current="true"`, `settings.general.item` including its `button[aria-pressed]` appearance cubes, `settings.plugins.tab`, `settings.models.provider-card`, and plain `[role="tablist"]` bars without slider spans; `ctx.shortcuts` and `Tooltip` from `@deepseek-ai/dsh-client-ui-primitives` are optional and degrade gracefully). Verified against DSH `0.2.1-rc.5`; selector updates may be needed if the shipped DOM changes.

## 结构 / Layout

```
package.json         bundle 清单（dsh.bundle.patch + dsh.client）
cordis.patch.yml     插入 mobile-sidebar 插件行
index.js             Host 半边（空实现，渲染在客户端）
client.js            Client 模块：CSS、幂等侧栏控制器、Tooltip 按钮、可配置品牌占位、框架/弹层观察、手机端设置适配、无障碍焦点与 Esc、导航收起
locale/{en,zh}.json  Plugin Manager 显示的标题与描述
icon.svg             插件图标
```

## 开发 / Development

本地开发时直接用 Plugin Manager 从目录安装本仓库（link 安装），修改 `client.js` 后需要重新安装 bundle 并刷新页面：Host 会缓存模块内容。

During development, install this directory through the Plugin Manager (link install). After editing `client.js`, reinstall the bundle and refresh the page — the Host caches module content.

## License

MIT
