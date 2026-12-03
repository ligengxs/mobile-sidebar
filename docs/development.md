# 开发者文档

本文档面向 `mobile-sidebar` 插件的维护者与贡献者，说明目录职责、本地调试流程、行为与布局规格以及 DSH 宿主兼容性契约。用户上手说明见 [README.md](../README.md)。

## 目录与模块职责

| 路径 | 职责 |
| --- | --- |
| [package.json](../package.json) | Bundle 清单，声明 `dsh.bundle.patch`、`dsh.client`（`platform: "web"` 与客户端依赖注入）、`exports` 与发布文件列表 `files`。 |
| [cordis.patch.yml](../cordis.patch.yml) | Cordis 补丁，插入 `mobile-sidebar` 插件行。 |
| [index.js](../index.js) | Host 入口（空 `apply()`，全部渲染与交互逻辑位于 Client 端）。 |
| [client.js](../client.js) | Client 模块，包含 CSS 规则、幂等侧边栏控制器、切换按钮、品牌区配置面板、框架与「设置」弹层观察、抽屉导航收起及无障碍管理。 |
| [locale/zh.json](../locale/zh.json)、[locale/en.json](../locale/en.json) | 插件管理界面读取的本地化标题与短摘要（`meta.title`、`meta.description`）。 |
| [icon.svg](../icon.svg) | 插件图标资源。 |
| [README.md](../README.md) | 面向使用者的入口文档。 |
| `docs/development.md` | 本文档，维护者参考与宿主兼容性契约。 |

## 本地开发与调试

前提：本机已安装 DSH，且已克隆本仓库。

1. 在「插件 → 添加插件」中输入本仓库的本地目录路径，完成链接（link）安装。
2. 编辑 [locale/zh.json](../locale/zh.json) 或 [locale/en.json](../locale/en.json) 后，刷新页面或重新打开「插件」面板即可生效（Host 直接从磁盘读取本地显示元数据）。
3. 编辑 [client.js](../client.js)、[index.js](../index.js) 或 [cordis.patch.yml](../cordis.patch.yml) 后，在「插件」页面先卸载再重新安装该 bundle（或重启 DSH 服务），随后刷新页面（`F5`），以刷新 Host 缓存的模块内容。
4. 新增运行时模块或资源文件时，同步更新 [package.json](../package.json) 的 `exports` 与 `files` 字段，避免打包分发时遗漏文件。

## 行为与布局规格

### 桌面端收起与滑动动画（`≥768px`）

- **零宽轨道覆盖**：当 `AppFrame` 同时带有 `data-sidebar-collapsed` 与 `data-rightbar-collapsed` 时，将左侧列宽置为 `0px`，隐藏默认 `56px` 图标栏。右侧边栏展开时保持宿主默认轨道行为（宿主内联 `grid-template-columns` 包含右侧边栏动态宽度，CSS 不覆盖该状态）。
- **同构滑动动画**：收起开始时由框架 `MutationObserver` 读取侧边栏内联 `style.width`（或 `ResizeObserver` 缓存值），写入 `--shide-sidebar-width`（回退值 `280px`），执行与右侧边栏一致的平移与延迟 `visibility` 切换；`150ms` 稳定后通过 `:not([style*="width"])` 隐藏宿主图标栏内容。规则尊重 `prefers-reduced-motion: reduce`。

### 切换按钮互斥与无对话头部兜底

- **坐标统一**：展开态侧边栏按钮、对话头部按钮（含无会话视图的 `11px` 上边距补偿）与无对话头部兜底浮层按钮统一对齐于 `(top: 11px, left: 20px)`，任一时刻仅显示一个按钮。
- **兜底与顶部避让**：主视图不包含对话头部时（如「插件」「自动化任务」），由 `shell.overlay` 槽位（`id: "mobile-sidebar.reopen"`, `order: -100`）提供展开按钮，并为主区域容器预留 `48px` 顶部内边距避免遮挡页面标题与内容。
- **平台与全屏互斥**：对话头部按钮已挂载或右侧边栏处于全屏（`data-rightbar-fullscreen`）时隐藏兜底按钮；macOS（`html[data-platform="darwin"]`）与 Windows 自定义标题栏（`html[data-windows-titlebar]`）保留桌面壳自带的窗口栏切换控件。
- **提示降级**：按钮优先使用宿主 `@deepseek-ai/dsh-client-ui-primitives` 的 `Tooltip` 展示快捷键；宿主缺少该组件或 `shortcuts` 服务时自动降级为原生 `title` 属性。

### 侧边栏品牌区可见性配置

- **配置入口与存储**：通过 `plugins.bundle.config` 槽位（`key: "mobile-sidebar"`）在插件详情页渲染下拉选择器，配置保存在 `localStorage` 键 `mobile-sidebar.hideBrand`，可选值为 `auto`、`always`、`never`。
- **默认策略**：`auto` 模式下仅在网页端隐藏品牌区，macOS 与 Windows 自定义标题栏桌面端自动保留品牌图标、版本标签与点击新建会话行为。
- **槽位覆盖机制**：需要隐藏时向 `sidebar.brand.mark` 与 `sidebar.brand.name` 注册 `priority: -1` 的空占位组件（带 `.shide-empty-mark` / `.shide-empty-name` 标记类），利用单槽最低优先级生效规则覆盖默认品牌而不改动周围控件。
- **顶行重排**：
  - 网页端隐藏品牌区时，折叠拖拽行高度并将切换按钮与紧邻的「新会话」按钮并排置于同一行（`margin-left: 44px`）；在 `@container (width < 256px)` 下隐藏「新会话」悬浮快捷键徽标并清除渐隐遮罩，避免窄侧边栏裁切文字，拖宽后恢复。
  - 网页端保留品牌区（`never`）时，收紧顶行流高并与品牌垂直居中对齐。
  - 桌面端手动选择 `always` 时，macOS 隐藏空品牌行；Windows 自定义标题栏将其折叠为 `height: 0; overflow: visible`，保持内部固定定位的标题栏按钮存活。

### 手机端覆盖抽屉（`<768px`）

- **断点对齐**：通过 `@media (width < 768px)` 与 `ResizeObserver` 维护的 `[data-shide-mobile]` 双重驱动，与宿主右侧边栏 `<768px` 规则一致且无 `1px` 缝隙。
- **覆盖层与触控**：抽屉以 `100%` 主框架宽度覆盖内容区，使用不透明背景 `var(--dsw-specific-sidebar-fill)`，隐藏侧边栏拖拽手柄，并通过 `::after`（`inset: -8px`）为切换按钮提供 `44×44` 触控热区；与全屏右侧边栏互斥。
- **导航自动收起与去重**：
  - 触发源包括侧边栏捕获阶段点击监听（`isSidebarNavigationTarget`）、`ctx.layout.panelInfo` 面板切换订阅以及 `document.body` 上「设置」弹层的挂载观察。
  - 全部状态变更经由 `createSidebarController` 的幂等 pending 锁转发给 `ctx.layout.toggleSidebar()`，避免同帧内并发触发导致二次翻转。
  - 点选会话行、搜索结果行、侧边栏或工作区「新会话」按钮、可见品牌区新建会话按钮、面板导航按钮（含重复点击当前已激活面板）或打开「设置」弹层时自动收起抽屉；文件夹展开/折叠、行内菜单、重命名、归档及搜索输入保持抽屉打开。
- **无障碍与键盘**：
  - 抽屉展开时，为被覆盖的兄弟框架区域设置 `inert` 与 `aria-hidden="true"`，并将焦点移入抽屉内的首个可见控件（优先聚焦切换按钮）。
  - 侧边栏完全收起时，为非 Windows 标题栏壳的侧边栏设置 `inert` 与 `aria-hidden="true"`，并将焦点还原至当前可见的展开按钮。
  - 抽屉展开且页面不存在打开的弹层/菜单、焦点不在输入控件时，按 `Esc` 收起抽屉。

### 手机端「设置」弹层适配（`<768px`）

- **无 DOM 变更重排**：通过纯 CSS Grid（3 行 × 2 列）重排 `[role="dialog"][data-shortcut-modal="settings"]`，对 `> nav` 与 `> nav + div` 应用 `display: contents`，不改动 React 托管节点。（已知取舍：Safari / WKWebView `< 17` 在 `display: contents` 下会丢弃 `<nav>` 地标角色。）
- **顶部标题行**：合并标题、不折行快捷操作按钮与 `44×44` 关闭按钮，兼顾 Windows 标题栏（`--dsh-frame-chrome-top`）、macOS 非全屏顶部避让（`--dsh-frame-top-clearance`）与 `env(safe-area-inset-*)`。
- **横向分组标签栏**：将左侧分组导航转为单行横向滚动条，溢出时通过 `data-shide-fade-left` / `data-shide-fade-right` 渲染左右渐隐遮罩；弹层打开、切换分组或窗口尺寸变化时，使用容器局部 `scrollTo` 将当前分组滚入视口（避免 `scrollIntoView` 在 iOS Safari 引起视口偏移）。
- **内容区窄屏优化**：正文区占满全宽并独立纵向滚动，收回通用设置项右内边距、将「外观」三选项排为单行三等分网格、纵向堆叠字体输入框、为非滑块型 `[role="tablist"]` 开启横向滚动、允许插件分组标题换行，并在 `<520px` 下将模型编辑行转为两行排布。

## 宿主兼容性契约

当前已在 DSH `0.2.1-rc.5` Web UI 上验证。宿主升级若变动下列接口、属性、选择器或层叠关系，需要同步核对 [client.js](../client.js) 顶部选择器常量与样式规则。

### 依赖服务与可选降级

| 类型 | 依赖项 | 说明 |
| --- | --- | --- |
| 必需服务 | `slots`、`layout`、`locale` | `client.js` 通过 `inject` 声明；`package.json` 的 `dsh.client.inject` 声明对应的客户端包依赖。 |
| 可选能力 | `ctx.layout.panelInfo` | 存在时订阅面板切换以自动收起手机端抽屉。 |
| 可选服务 | `shortcuts` | 通过 `ctx.inject(['shortcuts'], ...)` 绑定；缺失时回退为空目录，不显示快捷键提示。 |
| 可选模块 | `@deepseek-ai/dsh-client-ui-primitives` (`Tooltip`) | 缺失时按钮降级使用原生 `title`。 |

### 槽位契约

- `conversation.header.leading`：注册对话头部展开按钮。
- `shell.overlay`：注册无对话头部时的兜底展开按钮（`id: "mobile-sidebar.reopen"`, `order: -100`）。
- `plugins.bundle.config`：注册插件详情页品牌区配置项（`key: "mobile-sidebar"`）。
- `sidebar.brand.mark`、`sidebar.brand.name`：以 `priority: -1` 覆盖宿主默认品牌占位。
- DOM 槽位标记：`[data-slot="sidebar"]`、`[data-slot="main"]`、`[data-slot="settings.general.item"]`、`[data-slot="settings.plugins.tab"]`、`[data-slot="settings.models.provider-card"]`。

### 属性与结构锚点

- **框架与平台属性**：`data-sidebar-collapsed`、`data-rightbar-collapsed`、`data-rightbar-fullscreen`、`data-rightbar-col`、`data-dragging`、`data-rightbar-instant`、`data-side="sidebar"`、`data-conversation-header-leading`、`data-shell-leading`、`html[data-platform="darwin"]`、`html[data-fullscreen]`、`html[data-windows-titlebar]`。
- **侧边栏结构锚点**：`[data-slot="sidebar"] > div:has(> div[data-window-drag])`、拖拽行及其紧邻的「新会话」按钮（`div[data-window-drag] + button`，依赖其高度与内建 `inline-size` 容器快捷键子节点）、`[data-row-key^="workspace:"]`、`[role="treeitem"]`（及 `aria-selected` / `aria-expanded` / `aria-haspopup` / `aria-description`）。
- **「设置」弹层结构锚点**：`[role="dialog"][data-shortcut-modal="settings"]` 及其子结构 `> nav`、`> nav + div`、`aria-current="true"`、外观选项组 `div:has(> button[aria-pressed])`、非滑块型 `[role="tablist"]:not(:has(> span[aria-hidden="true"]))`、插件分组行与模型卡片编辑行。
- **插件自有属性与变量**：`data-shide-frame`、`data-shide-mobile`、`--shide-sidebar-width`、`data-shide-fade-left`、`data-shide-fade-right`。

### AppFrame 层叠顺序（`z-index`）

| `z-index` | 层级归属 | 说明 |
| --- | --- | --- |
| `10` | 停靠态右侧边栏 | `--dsh-dockkit-dock-layer` |
| `11` | AppFrame 拖拽手柄 | 手机端由本插件隐藏 |
| `15` | macOS 顶部前置区 | `darwin leadingSeat` |
| `20` | `shell.overlay` 浮层 | 无对话头部兜底按钮所在层 |
| `25` | 手机端左侧抽屉 | 高于 `shell.overlay`，低于全屏右侧边栏与弹层 |
| `40` | 全屏右侧边栏 | `--dsh-dockkit-dock-layer: 40`，与左抽屉互斥 |
| `100` | 悬浮提示 | portaled 时为 `1100` |
| `1000` | 模态对话框 | 「设置」、确认弹窗，挂载于 `document.body` |
| `1100` | 轻提示与弹出菜单 | 挂载于 `document.body` |
