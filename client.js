window.__ModuleLoader__.load({
	id: 'mobile-sidebar',
	factory(require) {
		const React = require('react');
		const h = React.createElement;
		let HostTooltip = null;
		try {
			const primitives = require('@deepseek-ai/dsh-client-ui-primitives');
			if (primitives !== null && primitives !== undefined && typeof primitives.Tooltip === 'function') {
				HostTooltip = primitives.Tooltip;
			}
		} catch {
			HostTooltip = null;
		}

		/** Dictionary namespace owned by this plugin. */
		const NS = 'mobile-sidebar';
		/** Simplified Chinese dictionary (the key-set source of truth). */
		const zh = {
			open: '打开侧边栏',
			'config.hideBrand.label': '侧边栏品牌区',
			'config.hideBrand.desc': '控制是否隐藏侧边栏顶部的品牌图标与文字（macOS / Windows 桌面端在「自动」模式下自动保留）。',
			'config.hideBrand.auto': '自动（仅网页端隐藏）',
			'config.hideBrand.always': '始终隐藏',
			'config.hideBrand.never': '保留品牌区'
		};
		/** English dictionary, checked complete against the zh key set. */
		const en = {
			open: 'Open sidebar',
			'config.hideBrand.label': 'Sidebar brand area',
			'config.hideBrand.desc': 'Choose whether to hide the sidebar brand mark and wordmark (desktop macOS / Windows titlebar shells keep it under Auto).',
			'config.hideBrand.auto': 'Auto (hide on Web only)',
			'config.hideBrand.always': 'Always hide',
			'config.hideBrand.never': 'Keep brand'
		};

		/**
		 * Frame geometry. The shipped AppFrame keeps a 56px collapsed rail on
		 * non-desktop platforms (`collapsedWidth`); the fully hidden collapse is
		 * the macOS desktop presentation. While the sidebar is collapsed and the
		 * right column reserves no track, zero the sidebar track so the rail
		 * takes no space at all — the same fully-hidden presentation the macOS
		 * desktop shell uses, driven purely by the frame's own published
		 * `data-sidebar-collapsed` / `data-rightbar-collapsed` attributes. With a
		 * right-column track the override stays off, because the frame's inline
		 * template carries that track's dynamic width and CSS cannot reproduce
		 * it; the rail keeps its shipped reopen toggle in that state.
		 *
		 * Mutual exclusion of the toggles: while the sidebar is expanded (or
		 * collapsed-with-rail, the right-track case) the sidebar's own button is
		 * the only toggle, and both reopen controls stay display:none. Only when
		 * the sidebar is fully hidden — the same two-attribute condition as the
		 * grid override — does a reopen control appear, so exactly one toggle is
		 * visible in every state. The primary reopen control lives in the
		 * conversation header's leading seat; the frame-level fallback (a
		 * `shell.overlay` entry, see the registration below) covers every main
		 * view that has no conversation header — Plugin Manager, Automation and
		 * any future panel — where that header seat is not mounted (Settings is
		 * a `document.body`-portaled modal rather than a main panel, so the
		 * underlying main view retains its own header or fallback). The fallback
		 * hides itself while the conversation header's own toggle is mounted
		 * (`[data-conversation-header-leading] .shide-toggle`) and while the
		 * right panel is fullscreen (that panel owns the screen and its own
		 * close control), so the two reopen controls never overlap and another
		 * plugin replacing `conversation.header.leading` cannot strand the user
		 * without a reopen control. Whenever the fallback is shown, the center
		 * column reserves 48px of top padding so the overlay button sits in its
		 * own strip above the panel's scrollport instead of covering page
		 * titles, back buttons, or scrolled content. The visibility rule
		 * outranks the base rule, so the platform guards need !important; the
		 * desktop shells keep their own window-chrome toggle (and the
		 * windows-titlebar toggles live inside `SidebarRoot` with
		 * `position: fixed`, so `html[data-windows-titlebar]` is excluded from
		 * the `SidebarRoot` `transform`/`visibility`/`opacity`/`inert` hiding
		 * rules and only activates the mobile overlay drawer while expanded).
		 *
		 * Both reopen controls render visibly only in the collapsed state, so
		 * their accessible name and tooltip carry the static "open" phrasing.
		 * On sessionless conversation headers (`headerSessionless`), where the
		 * header drops top padding and renders an empty title row, the toggle
		 * receives an 11px top margin so it stays aligned at (top: 11px, left:
		 * 20px) across expanded, sessioned, sessionless, and fallback states.
		 *
		 * The animation is a structural clone of the right sidebar's dock
		 * slide, whose transitions are declared unconditionally rather than
		 * gated on the frame's transient `data-animating` flag: the sidebar
		 * root (`[data-slot="sidebar"] > div:has(> div[data-window-drag])`,
		 * bypassing the slot system's boxless `display: contents` wrapper and
		 * avoiding non-sidebar drag rows such as Plugin Manager's detail top)
		 * always carries a transform transition, and the fully-hidden state
		 * glides it out by exactly the captured sidebar width W with a delayed
		 * visibility flip and pointer-events:none — the same closed-dock rule
		 * shape the right panel uses. The width is captured at collapse-start
		 * by a frame-scoped MutationObserver on `AppFrame` reading inline
		 * `style.width` (or ResizeObserver cache) without synchronous reflow,
		 * and written as `--shide-sidebar-width`. The rail-mode content that
		 * mounts at the 150ms settle point (when React clears inline `width`)
		 * is held invisible via `:not([style*="width"])`.
		 *
		 * Brand visibility is configurable (`hideBrand`: `auto` | `always` |
		 * `never`, exposed in Plugin Manager via `plugins.bundle.config`). Under
		 * `auto`, desktop shells (`darwin` / `windows-titlebar`) are exempted so
		 * their brand artwork, version badge, and click-to-new-session stay
		 * intact; if a desktop user explicitly selects `always`, the empty
		 * `darwin` logo row is hidden (`display:none`) while `windows-titlebar`
		 * collapses its logo row to `height:0; overflow:visible` so the
		 * fixed-position titlebar toggle stays mounted. On Web with the brand
		 * hidden, the drag row collapses to zero flow height (`min-height: 0`,
		 * `overflow: visible`, empty identity button `display:none`), placing
		 * the wide toggle at (top: 11px, left: 20px) on the same row as the
		 * adjacent New Session button (`margin-left: 44px`, shared vertical
		 * center at y = 25px, 8px visual gap, and zero overlap with the mobile
		 * 44×44 touch target). Because sharing the row narrows New Session by
		 * 42px, a `@container (width < 256px)` query on the button's built-in
		 * `inline-size` container hides the hover shortcut badge and clears the
		 * fade mask at narrow widths (including the 264–280px defaults) so
		 * labels stay centered without clipping or jump, restoring the shortcut
		 * once widened. When the brand is kept on Web (`never`), the drag row
		 * tightens to flow height (`padding: 5px 0 0 8px`, `margin-bottom:
		 * 12px`) so the toggle stays at (top: 11px, left: 20px) vertically
		 * centered with the brand and cleanly spaced above New Session (initial
		 * mobile drawer focus targets the toggle directly to avoid landing on
		 * the visually second brand button; Tab order remains DOM order as a
		 * CSS-only non-DOM-mutating tradeoff).
		 *
		 * Below 768px (`@media (width < 768px)` plus `ResizeObserver`-driven
		 * `[data-shide-mobile]` on `AppFrame`, matching the right dock's exact
		 * `< 768` rule with no 1px gap), the sidebar becomes a container-relative
		 * (`top: var(--dsh-frame-chrome-top, 0px)`, `bottom: 0`, `height: auto`,
		 * `width: 100%`, opaque `var(--dsw-specific-sidebar-fill)` so macOS
		 * drawers do not bleed through, `translateX(-100%)` on non-Windows
		 * titlebar shells) overlay drawer at `z-index: 25`
		 * with the sidebar `DragHandle` hidden, 44×44 touch targets via
		 * `::after`, `Escape` dismissal, `inert`/`aria-hidden` and focus
		 * management, and mutual exclusion against `[data-rightbar-fullscreen]`.
		 * Mobile dismissal uses a capture-phase click listener on
		 * `[data-slot="sidebar"]` (distinguishing navigation controls from
		 * folder toggles, inline menus, rename, archive, and search inputs),
		 * public `ctx.layout.panelInfo` non-null switches, and a shallow
		 * `document.body` observer for the Settings modal — avoiding private
		 * `uiWorkspace.selection` and time-based throttling via an idempotent
		 * pending-state lock in `createSidebarController`.
		 *
		 * Mobile Settings modal (`@media (width < 768px)`): the shipped
		 * Settings dialog renders a fixed 188px left `<nav>` beside the content
		 * column inside `max-width: calc(100vw - 48px)`, crushing the right
		 * content pane on phones. Below 768px, `[role="dialog"][data-shortcut-modal="settings"]`
		 * switches to a full-viewport 3-row × 2-column CSS Grid (using
		 * `display: contents` on `> nav` and `> nav + div` so React's DOM stays
		 * untouched; note that Safari / WKWebView < 17 drops the `<nav>`
		 * landmark role under `display: contents`, an intentional tradeoff to
		 * avoid mutating React-owned modal nodes):
		 * - Row 1 pairs the title with header actions (no-wrap buttons,
		 *   shrinkable alert text) and a 44×44 touch-target close button,
		 *   respecting `--dsh-frame-chrome-top` (Windows), `--dsh-frame-top-clearance`
		 *   (non-fullscreen macOS), and `env(safe-area-inset-*)`.
		 * - Row 2 turns the section list into a single horizontal scrollable
		 *   tab strip with edge-fade overflow indicators (`data-shide-fade-*`)
		 *   and container-local `scrollTo` (avoiding `scrollIntoView` visual-
		 *   viewport shifts on iOS Safari) triggered on open, section switch,
		 *   and resize/orientation change.
		 * - Row 3 gives the active section 100% width with a crisp top divider,
		 *   safe-area bottom/inline padding, reclaimed general-row text padding
		 *   (`:has(> div)`), a single-row 3-column compact tile grid for
		 *   `AppearanceRow` (`div:has(> button[aria-pressed])`), stacked
		 *   `FontFamilyRow` inputs, non-primitive horizontal `[role="tablist"]`
		 *   bars (excluding `SegmentedControl` / `Tabs` with
		 *   `> span[aria-hidden="true"]` indicators), wrappable
		 *   `PluginInventory` group headers, and tightened `ModelsSection`
		 *   cards with two-row model editing below 520px.
		 */
		const FRAME_SEL = ':is([data-shide-frame],div:has(> [data-rightbar-col]),div[style*="grid-template-columns"]:has([data-slot="sidebar"]))';
		const SIDEBAR_ROOT_SEL = '[data-slot="sidebar"] > div:has(> div[data-window-drag])';
		const SIDEBAR_TOGGLE_BTN_SEL = 'button:has(svg path[d="M5.5 1.5V14.5"]),button:last-of-type:has(> svg)';
		const WEB_WIDE_DRAG_SEL = 'html:not([data-platform="darwin"]):not([data-windows-titlebar]) [data-slot="sidebar"] > div[style*="width"] > div[data-window-drag]';
		const WEB_WIDE_EMPTY_DRAG_SEL = `${WEB_WIDE_DRAG_SEL}:has(.shide-empty-name)`;
		const WEB_WIDE_COMPACT_NEW_SESSION_SEL = `${WEB_WIDE_EMPTY_DRAG_SEL} + button`;
		const SETTINGS_MODAL_SEL = '[role="dialog"][data-shortcut-modal="settings"]';
		const SETTINGS_APPEARANCE_ROW_SEL = `${SETTINGS_MODAL_SEL} [data-slot="settings.general.item"] div:has(> button[aria-pressed])`;
		const SETTINGS_PLAIN_TABLIST_SEL = `${SETTINGS_MODAL_SEL} [role="tablist"]:not(:has(> span[aria-hidden="true"]))`;
		const SETTINGS_PLUGIN_GROUP_ROW_SEL = `${SETTINGS_MODAL_SEL} [data-slot="settings.plugins.tab"] div:has(> button[aria-expanded][aria-controls] + div)`;
		const SETTINGS_MODEL_CARD_SEL = `${SETTINGS_MODAL_SEL} li:has(> [data-slot="settings.models.provider-card"])`;
		const SETTINGS_MODEL_ROW_SEL = `${SETTINGS_MODAL_SEL} div:has(> input[type="text"] + input[type="text"] + button)`;
		/**
		 * Stacking contract inside AppFrame (verified against DSH 0.2.1-rc.5):
		 *   10  docked rightbar (--dsh-dockkit-dock-layer)
		 *   11  AppFrame DragHandle (hidden on mobile by the rule below)
		 *   15  darwin leadingSeat
		 *   20  shell.overlay (.pI_x6G_overlayLayer)
		 *   25  mobile left drawer (above shell.overlay, below rightbar/modals)
		 *   40  fullscreen rightbar (--dsh-dockkit-dock-layer: 40; mutually exclusive)
		 *  100  tooltips & hover cards (1100 when portaled)
		 * 1000  modals & dialogs (Settings, ConfirmModal — portaled to document.body)
		 * 1100  toasts & portaled menus (fixed on document.body)
		 */
		const mobileRules = (frame) => [
			`${frame}[data-rightbar-collapsed]{grid-template-columns:0px minmax(0px,1fr) minmax(0px,0px)!important}`,
			`${frame}[data-rightbar-collapsed] > div:first-child{overflow:visible}`,
			`html:not([data-windows-titlebar]) ${frame}[data-rightbar-collapsed] > div:first-child ${SIDEBAR_ROOT_SEL},html[data-windows-titlebar] ${frame}[data-rightbar-collapsed]:not([data-sidebar-collapsed]) > div:first-child ${SIDEBAR_ROOT_SEL}{position:absolute;top:var(--dsh-frame-chrome-top,0px);bottom:0;left:0;width:100%!important;height:auto;z-index:25;background:var(--dsw-specific-sidebar-fill)}`,
			`html:not([data-windows-titlebar]) ${frame}[data-rightbar-collapsed][data-sidebar-collapsed] > div:first-child ${SIDEBAR_ROOT_SEL}{transform:translateX(-100%);pointer-events:none}`,
			`${frame}[data-rightbar-collapsed] > [data-side="sidebar"]{display:none!important;pointer-events:none!important}`,
			`${frame} .shide-toggle::after,${frame} ${SIDEBAR_ROOT_SEL} > div[data-window-drag] > button:has(> svg)::after{content:"";position:absolute;inset:-8px}`,
			`html:not([data-platform="darwin"]):not([data-windows-titlebar]) ${frame}[data-rightbar-collapsed]:not([data-rightbar-fullscreen]):not(:has([data-conversation-header-leading] .shide-toggle)) > div:has(> [data-slot="main"]){box-sizing:border-box;padding-top:48px}`
		].join('');

		const mobileSettingsRules = [
			`${SETTINGS_MODAL_SEL}{box-sizing:border-box;display:grid;grid-template-columns:minmax(0,auto) minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr);width:100%;max-width:100%;height:calc(100% - var(--dsh-frame-chrome-top,0px));max-height:calc(100% - var(--dsh-frame-chrome-top,0px));margin-top:var(--dsh-frame-chrome-top,0px);padding-top:env(safe-area-inset-top,0px);border-radius:0;box-shadow:none}`,
			`html[data-platform="darwin"]:not([data-fullscreen]) ${SETTINGS_MODAL_SEL}{padding-top:max(var(--dsh-frame-top-clearance,48px),env(safe-area-inset-top,0px))}`,
			`${SETTINGS_MODAL_SEL} > nav,${SETTINGS_MODAL_SEL} > nav + div{display:contents}`,
			`${SETTINGS_MODAL_SEL} > nav > div:first-child{box-sizing:border-box;grid-column:1;grid-row:1;display:flex;align-items:center;min-height:48px;padding:8px 8px 4px max(16px,env(safe-area-inset-left,0px));white-space:nowrap}`,
			`${SETTINGS_MODAL_SEL} > nav + div > div:first-child{box-sizing:border-box;grid-column:2;grid-row:1;display:flex;align-items:center;justify-content:flex-end;gap:14px;height:auto;min-height:48px;min-width:0;padding:8px max(12px,env(safe-area-inset-right,0px)) 4px 8px}`,
			`${SETTINGS_MODAL_SEL} > nav + div > div:first-child > div:first-child button{white-space:nowrap;flex:none}`,
			`${SETTINGS_MODAL_SEL} > nav + div > div:first-child > div:first-child [role="alert"]{min-width:0;flex:1 1 0;max-width:none}`,
			`${SETTINGS_MODAL_SEL} > nav + div > div:first-child > button:last-child{position:relative;flex:none}`,
			`${SETTINGS_MODAL_SEL} > nav + div > div:first-child > button:last-child::after{content:"";position:absolute;inset:-8px}`,
			`${SETTINGS_MODAL_SEL} > nav > div:last-child{box-sizing:border-box;grid-column:1/-1;grid-row:2;display:flex;flex-direction:row;align-items:center;gap:4px;padding:4px max(12px,env(safe-area-inset-right,0px)) 10px max(12px,env(safe-area-inset-left,0px));overflow-x:auto;overflow-y:hidden;scrollbar-width:none;overscroll-behavior-x:contain;scroll-padding-inline:28px;-webkit-overflow-scrolling:touch}`,
			`${SETTINGS_MODAL_SEL} > nav > div:last-child::-webkit-scrollbar{display:none}`,
			`${SETTINGS_MODAL_SEL} > nav > div:last-child[data-shide-fade-right]:not([data-shide-fade-left]){-webkit-mask-image:linear-gradient(to right,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(to right,#000 calc(100% - 28px),transparent)}`,
			`${SETTINGS_MODAL_SEL} > nav > div:last-child[data-shide-fade-left]:not([data-shide-fade-right]){-webkit-mask-image:linear-gradient(to left,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(to left,#000 calc(100% - 28px),transparent)}`,
			`${SETTINGS_MODAL_SEL} > nav > div:last-child[data-shide-fade-left][data-shide-fade-right]{-webkit-mask-image:linear-gradient(to right,transparent,#000 28px,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(to right,transparent,#000 28px,#000 calc(100% - 28px),transparent)}`,
			`${SETTINGS_MODAL_SEL} > nav > div:last-child > button{flex:none;width:auto;height:38px;padding:0 12px;gap:6px;font-size:13px;line-height:20px;white-space:nowrap}`,
			`${SETTINGS_MODAL_SEL} > nav > div:last-child > button[aria-current="true"]{font-weight:500}`,
			`${SETTINGS_MODAL_SEL} > nav > div:last-child > button > span{flex:none;overflow:visible;text-overflow:clip}`,
			`${SETTINGS_MODAL_SEL} > nav + div > div:last-child{box-sizing:border-box;grid-column:1/-1;grid-row:3;min-width:0;min-height:0;border-top:.5px solid var(--dsw-alias-border-l2);padding:12px max(16px,env(safe-area-inset-right,0px)) calc(20px + env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px));overflow-y:auto;overscroll-behavior:contain}`,
			`${SETTINGS_MODAL_SEL} [data-slot="settings.general.item"] > div > div:first-child:not(:last-child):has(> div),${SETTINGS_MODAL_SEL} [data-slot="settings.general.item"] > div > div > div:first-child:not(:last-child):has(> div),${SETTINGS_MODAL_SEL} [data-slot="settings.general.item"] > div > div > div > div:first-child:not(:last-child):has(> div){padding-right:0}`,
			`${SETTINGS_APPEARANCE_ROW_SEL}{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}`,
			`${SETTINGS_APPEARANCE_ROW_SEL} > button[aria-pressed]{box-sizing:border-box;min-width:0;width:100%;padding:12px 8px;font-size:13px;line-height:20px;text-align:center;overflow-wrap:break-word}`,
			`${SETTINGS_APPEARANCE_ROW_SEL} > button[aria-pressed] > svg{flex:none}`,
			`${SETTINGS_MODAL_SEL} [data-slot="settings.general.item"] div:has(> span > input){flex-direction:column;align-items:stretch;gap:10px}`,
			`${SETTINGS_MODAL_SEL} [data-slot="settings.general.item"] div:has(> span > input) > span:has(> input){box-sizing:border-box;flex:none;width:100%}`,
			`${SETTINGS_PLAIN_TABLIST_SEL}{gap:16px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none}`,
			`${SETTINGS_PLAIN_TABLIST_SEL}::-webkit-scrollbar{display:none}`,
			`${SETTINGS_PLAIN_TABLIST_SEL} > [role="tab"]{flex:none;white-space:nowrap}`,
			`${SETTINGS_PLAIN_TABLIST_SEL} > [role="tab"]::after{bottom:0}`,
			`${SETTINGS_PLAIN_TABLIST_SEL} > [role="tab"]:focus-visible{outline-offset:-2px}`,
			`${SETTINGS_PLUGIN_GROUP_ROW_SEL}{flex-wrap:wrap}`,
			`${SETTINGS_PLUGIN_GROUP_ROW_SEL} > div{min-width:0;max-width:100%}`,
			`${SETTINGS_PLUGIN_GROUP_ROW_SEL} > div > :first-child,${SETTINGS_PLUGIN_GROUP_ROW_SEL} > div button{box-sizing:border-box;min-width:0;max-width:100%}`,
			`${SETTINGS_PLUGIN_GROUP_ROW_SEL} > div button > span{min-width:0}`,
			`${SETTINGS_MODEL_CARD_SEL}{padding:12px}`,
			`${SETTINGS_MODEL_CARD_SEL} > div:first-child:has(> span){flex-wrap:wrap;gap:8px}`,
			`${SETTINGS_MODEL_CARD_SEL} > div:first-child:has(> span) ~ div:has(input){padding:12px}`
		].join('');

		const narrowPhoneSettingsRules = [
			`${SETTINGS_MODEL_ROW_SEL}{grid-template-columns:minmax(0,1fr) auto auto}`,
			`${SETTINGS_MODEL_ROW_SEL} > input:nth-of-type(1){grid-column:1;grid-row:1}`,
			`${SETTINGS_MODEL_ROW_SEL} > button:nth-of-type(1){grid-column:2;grid-row:1}`,
			`${SETTINGS_MODEL_ROW_SEL} > button:nth-of-type(2){grid-column:3;grid-row:1}`,
			`${SETTINGS_MODEL_ROW_SEL} > input:nth-of-type(2){grid-column:1/-1;grid-row:2}`
		].join('');

		const CSS = [
			'[data-sidebar-collapsed][data-rightbar-collapsed]{grid-template-columns:0px minmax(0px,1fr) minmax(0px,0px)!important}',
			'.shide-toggle{border-radius:var(--dsw-radius-sm);cursor:pointer;width:28px;height:28px;margin:0;padding:0;border:none;color:var(--dsw-alias-label-secondary);background:0 0;flex:none;justify-content:center;align-items:center;display:none;position:relative;font:inherit}',
			'.shide-toggle:hover{background:var(--dsw-alias-interactive-bg-hover)}',
			'.shide-toggle:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:-2px}',
			'[data-sidebar-collapsed][data-rightbar-collapsed] .shide-toggle{display:inline-flex}',
			'html[data-platform="darwin"] .shide-toggle,html[data-windows-titlebar] .shide-toggle{display:none!important}',
			'.shide-fallback{position:absolute;top:11px;left:20px}',
			'[data-sidebar-collapsed][data-rightbar-collapsed]:has([data-conversation-header-leading] .shide-toggle) .shide-fallback{display:none!important}',
			'[data-rightbar-fullscreen] .shide-toggle{display:none!important}',
			'html:not([data-platform="darwin"]):not([data-windows-titlebar]) [data-sidebar-collapsed][data-rightbar-collapsed] [data-conversation-header-leading]:has(+ div:empty) .shide-toggle{margin-top:11px}',
			'html:not([data-platform="darwin"]):not([data-windows-titlebar]) [data-sidebar-collapsed][data-rightbar-collapsed]:not([data-rightbar-fullscreen]):not(:has([data-conversation-header-leading] .shide-toggle)) > div:has(> [data-slot="main"]){box-sizing:border-box;padding-top:48px}',
			`${FRAME_SEL}:not([data-dragging]):not([data-rightbar-instant]):not([data-rightbar-fullscreen]){transition:grid-template-columns var(--ds-transition-duration-slow) var(--ds-ease-in-out)}`,
			`html:not([data-windows-titlebar]) ${SIDEBAR_ROOT_SEL}{transition:transform var(--ds-transition-duration-slow) var(--ds-ease-in-out);animation:none}`,
			`html:not([data-windows-titlebar]) [data-sidebar-collapsed][data-rightbar-collapsed] > div:first-child ${SIDEBAR_ROOT_SEL}{transform:translateX(calc(-1 * var(--shide-sidebar-width, 280px)));visibility:hidden;pointer-events:none;transition:transform var(--ds-transition-duration-slow) var(--ds-ease-in-out),visibility 0s linear var(--ds-transition-duration-slow)}`,
			`html:not([data-windows-titlebar]) [data-sidebar-collapsed][data-rightbar-collapsed] > div:first-child ${SIDEBAR_ROOT_SEL}:not([style*="width"]) > *{opacity:0;animation:none}`,
			`@media (prefers-reduced-motion:reduce){${FRAME_SEL}:not([data-dragging]):not([data-rightbar-instant]):not([data-rightbar-fullscreen]),html:not([data-windows-titlebar]) ${SIDEBAR_ROOT_SEL},html:not([data-windows-titlebar]) [data-sidebar-collapsed][data-rightbar-collapsed] > div:first-child ${SIDEBAR_ROOT_SEL}{transition:none}}`,
			`@media (width < 768px){${mobileRules(FRAME_SEL)}${mobileSettingsRules}}`,
			`@media (width < 520px){${narrowPhoneSettingsRules}}`,
			mobileRules('[data-shide-mobile]'),
			`${WEB_WIDE_DRAG_SEL}{height:auto;margin-bottom:12px;padding:5px 0 0 8px;justify-content:flex-start;overflow:visible}`,
			`${WEB_WIDE_DRAG_SEL} > button:has(svg path[d="M5.5 1.5V14.5"]),${WEB_WIDE_DRAG_SEL} > button:last-of-type:has(> svg){order:-1;position:relative}`,
			`${WEB_WIDE_EMPTY_DRAG_SEL}{height:0;min-height:0;margin:0;padding:0;align-items:flex-start;overflow:visible}`,
			`${WEB_WIDE_DRAG_SEL} > button:has(.shide-empty-name){display:none}`,
			`${WEB_WIDE_EMPTY_DRAG_SEL} > button:has(svg path[d="M5.5 1.5V14.5"]),${WEB_WIDE_EMPTY_DRAG_SEL} > button:last-of-type:has(> svg){top:5px;left:8px;z-index:1}`,
			`${WEB_WIDE_COMPACT_NEW_SESSION_SEL}{margin-left:44px}`,
			`@container (width < 256px){${WEB_WIDE_COMPACT_NEW_SESSION_SEL} > span:first-child{overflow:visible;-webkit-mask-image:none;mask-image:none}${WEB_WIDE_COMPACT_NEW_SESSION_SEL} > span + span{display:none}}`,
			'html[data-platform="darwin"] [data-slot="sidebar"] > div[style*="width"] > div[data-window-drag]:has(.shide-empty-name){display:none}',
			'html[data-windows-titlebar] [data-slot="sidebar"] > div[style*="width"] > div[data-window-drag]:has(.shide-empty-name){height:0;min-height:0;margin:0;padding:0;overflow:visible}',
			'html[data-windows-titlebar] [data-slot="sidebar"] > div[style*="width"] > div[data-window-drag] > button:has(.shide-empty-name){display:none}',
			'html:not([data-platform="darwin"]):not([data-windows-titlebar]) [data-slot="sidebar"] > div:not([style*="width"]) > div[data-window-drag] > button:has(.shide-empty-mark) svg:has(path[d="M5.5 1.5V14.5"]),html:not([data-platform="darwin"]):not([data-windows-titlebar]) [data-slot="sidebar"] > div:not([style*="width"]) > div[data-window-drag] > button:has(.shide-empty-mark) > svg{display:inline}',
			'[data-slot="sidebar"] div[data-window-drag] > button:has(.shide-empty-name){visibility:hidden}',
			'.shide-config{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 14px;border-radius:var(--dsw-radius-md);border:.5px solid var(--dsw-alias-border-l3);background:var(--dsw-alias-bg-layer-1,transparent)}',
			'.shide-config-meta{display:flex;flex-direction:column;gap:4px;min-width:0}',
			'.shide-config-label{font-size:14px;font-weight:500;line-height:20px;color:var(--dsw-alias-label-primary)}',
			'.shide-config-desc{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}',
			'.shide-config-select{box-sizing:border-box;flex:none;height:32px;padding:0 10px;border-radius:var(--dsw-radius-sm);border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;cursor:pointer}',
			'.shide-config-select:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}',
			'@media (width < 768px){.shide-config{flex-direction:column;align-items:stretch;gap:10px}.shide-config-select{width:100%}}',
			'[data-shide-mobile] .shide-config{flex-direction:column;align-items:stretch;gap:10px}',
			'[data-shide-mobile] .shide-config-select{width:100%}'
		].join('\n');

		/** Stable empty catalog for the missing-service fallback. */
		const NO_ROWS = [];
		/** Fallback shortcut catalog API when the service is absent. */
		const FALLBACK_CATALOG = {
			subscribe: () => () => {},
			getSnapshot: () => NO_ROWS
		};

		/** Mobile breakpoint matching the right dock's `viewportWidth < 768` rule without a 1px gap. */
		const MOBILE_BREAKPOINT = 768;
		const MOBILE_QUERY = '(width < 768px)';

		/**
		 * The application frame: prefer the structural column landmark
		 * (`div[data-rightbar-col]`'s parent) so the lookup survives inline
		 * style changes, with inline grid-template-columns as fallback.
		 * @returns the frame element, or null before the shell mounts.
		 */
		function frameElement() {
			const rightbarCol = document.querySelector('div[data-rightbar-col]');
			if (rightbarCol !== null && rightbarCol.parentElement instanceof HTMLElement) {
				return rightbarCol.parentElement;
			}
			return document.querySelector('div[style*="grid-template-columns"]:has([data-slot="sidebar"])')
				?? document.querySelector('div[style*="grid-template-columns"]:has(div[data-window-drag])');
		}

		/**
		 * Locate the real SidebarRoot box beneath the boxless display:contents
		 * slot wrapper, using the same selector contract as the CSS rules.
		 * @param frame - optional frame scope.
		 * @returns the SidebarRoot element, or null if not mounted.
		 */
		function sidebarRootElement(frame) {
			const scope = frame ?? frameElement();
			if (scope === null || scope === undefined) return null;
			return scope.querySelector(SIDEBAR_ROOT_SEL);
		}

		/**
		 * Read the sidebar's wide width without forcing a synchronous reflow
		 * when the shipped inline width or ResizeObserver cache is available.
		 * @param root - the SidebarRoot element.
		 * @param cachedWidth - last observed expanded width from ResizeObserver.
		 * @returns rounded width in px, or 0 if unavailable.
		 */
		function readSidebarWidth(root, cachedWidth) {
			if (root instanceof HTMLElement) {
				const inlineWidth = parseFloat(root.style.width);
				if (Number.isFinite(inlineWidth) && inlineWidth > 0) return Math.round(inlineWidth);
			}
			if (cachedWidth > 0) return Math.round(cachedWidth);
			if (root instanceof HTMLElement) {
				const rectWidth = root.getBoundingClientRect().width;
				if (rectWidth > 0) return Math.round(rectWidth);
			}
			return 0;
		}

		/**
		 * Check whether a button inside `div[data-window-drag]` is the sidebar
		 * collapse/expand toggle rather than the clickable brand button.
		 * @param button - button element inside the sidebar drag row.
		 * @returns true when the button is the sidebar toggle control.
		 */
		function isSidebarDragToggle(button) {
			if (!(button instanceof Element)) return false;
			try {
				return button.matches(SIDEBAR_TOGGLE_BTN_SEL);
			} catch {
				return false;
			}
		}

		/**
		 * Decide whether a click inside the sidebar represents an intentional
		 * navigation (session row, search result row, new-session button,
		 * visible brand new-session button, workspace new-session action, or
		 * global panel nav button including re-clicking the active panel)
		 * versus an in-drawer interaction (folder expand/collapse, inline
		 * More/Pin/Archive/Unarchive buttons, rename inputs, search input, the
		 * sidebar toggle, or bare drag-row space).
		 * @param target - click event target.
		 * @param sidebarRoot - the real SidebarRoot element.
		 * @returns true when the click should dismiss the mobile drawer.
		 */
		function isSidebarNavigationTarget(target, sidebarRoot) {
			if (!(target instanceof Element) || sidebarRoot === null || !sidebarRoot.contains(target)) return false;
			if (target.closest('input, textarea, select, [contenteditable="true"]')) return false;
			const dragRow = target.closest('[data-window-drag]');
			if (dragRow !== null && sidebarRoot.contains(dragRow)) {
				const dragButton = target.closest('button');
				if (dragButton === null || !dragRow.contains(dragButton)) return false;
				if (dragButton.hasAttribute('aria-haspopup') || dragButton.hasAttribute('aria-expanded')) return false;
				if (isSidebarDragToggle(dragButton) || dragButton.querySelector('.shide-empty-name') !== null) return false;
				return true;
			}
			const button = target.closest('button, a[href]');
			if (button !== null && sidebarRoot.contains(button)) {
				if (button.hasAttribute('aria-haspopup') || button.hasAttribute('aria-expanded')) return false;
				if (button.closest('nav') !== null) return true;
				if (button.parentElement === sidebarRoot) return true;
				const workspaceRow = button.closest('[data-row-key^="workspace:"]');
				if (workspaceRow !== null) {
					if (button.hasAttribute('aria-keyshortcuts')) return true;
					const rowButtons = workspaceRow.querySelectorAll('button');
					return rowButtons.length >= 2 && rowButtons[rowButtons.length - 1] === button;
				}
				return false;
			}
			const treeItem = target.closest('[role="treeitem"]');
			if (treeItem !== null && sidebarRoot.contains(treeItem)) {
				if (treeItem.hasAttribute('aria-expanded') || treeItem.hasAttribute('aria-description')) return false;
				return treeItem.hasAttribute('aria-selected');
			}
			return false;
		}

		/**
		 * Locate the Settings modal dialog inside a newly inserted body child.
		 * @param node - direct child added to document.body.
		 * @returns the Settings dialog element, or null if absent.
		 */
		function findSettingsModal(node) {
			if (!(node instanceof Element)) return null;
			if (node.matches(SETTINGS_MODAL_SEL)) return node;
			return node.querySelector(SETTINGS_MODAL_SEL);
		}

		/**
		 * Locate the horizontal section tab list inside a mounted Settings modal.
		 * @param modal - mounted Settings dialog element.
		 * @returns the navList container, or null if unavailable.
		 */
		function settingsNavList(modal) {
			if (!(modal instanceof HTMLElement)) return null;
			const nav = modal.querySelector('nav');
			if (!(nav instanceof HTMLElement)) return null;
			const list = nav.lastElementChild;
			return list instanceof HTMLElement ? list : null;
		}

		/**
		 * Synchronize horizontal overflow edge-fade flags on the Settings tab
		 * strip so overflowing tabs carry a subtle visual scroll hint without
		 * dimming when all tabs fit.
		 * @param navList - the Settings tab strip container.
		 * @param active - true only on mobile viewports while the modal is open.
		 */
		function syncSettingsNavFade(navList, active) {
			if (!(navList instanceof HTMLElement)) return;
			if (!active || !navList.isConnected || navList.clientWidth <= 0) {
				navList.removeAttribute('data-shide-fade-left');
				navList.removeAttribute('data-shide-fade-right');
				return;
			}
			const hasLeft = navList.scrollLeft > 2;
			const hasRight = navList.scrollLeft + navList.clientWidth < navList.scrollWidth - 2;
			if (hasLeft) navList.setAttribute('data-shide-fade-left', '');
			else navList.removeAttribute('data-shide-fade-left');
			if (hasRight) navList.setAttribute('data-shide-fade-right', '');
			else navList.removeAttribute('data-shide-fade-right');
		}

		/**
		 * Scroll the active section button inside the Settings horizontal tab
		 * strip into view using container-local `scrollTo` (never `scrollIntoView`,
		 * which can shift iOS Safari's visual viewport when zoomed or keyboard-open).
		 * @param modal - mounted Settings dialog element.
		 * @param instant - use non-animated scrolling (e.g. on open or resize).
		 */
		function scrollActiveSettingsTab(modal, instant) {
			if (!(modal instanceof HTMLElement) || !modal.isConnected) return;
			const navList = settingsNavList(modal);
			if (navList === null) return;
			const activeTab = navList.querySelector('button[aria-current="true"]');
			if (activeTab instanceof HTMLElement) {
				const listRect = navList.getBoundingClientRect();
				const tabRect = activeTab.getBoundingClientRect();
				if (listRect.width > 0 && tabRect.width > 0) {
					const pad = 28;
					let targetLeft = null;
					if (tabRect.left < listRect.left + pad) {
						targetLeft = navList.scrollLeft + (tabRect.left - listRect.left - pad);
					} else if (tabRect.right > listRect.right - pad) {
						targetLeft = navList.scrollLeft + (tabRect.right - listRect.right + pad);
					}
					if (targetLeft !== null) {
						const maxScroll = Math.max(0, navList.scrollWidth - navList.clientWidth);
						const clamped = Math.max(0, Math.min(maxScroll, Math.round(targetLeft)));
						if (clamped !== Math.round(navList.scrollLeft)) {
							const reducedMotion = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
							const behavior = instant || reducedMotion ? 'auto' : 'smooth';
							if (typeof navList.scrollTo === 'function') {
								navList.scrollTo({ left: clamped, behavior });
							} else {
								navList.scrollLeft = clamped;
							}
						}
					}
				}
			}
			syncSettingsNavFade(navList, true);
		}

		function isRightbarFullscreen(frame) {
			const target = frame ?? frameElement();
			return target !== null && target !== undefined && target.hasAttribute('data-rightbar-fullscreen');
		}

		/**
		 * The one plugin-side entry point for changing the sidebar state. Every
		 * trigger this plugin owns — the header toggle, the frame-level
		 * fallback, and navigation dismissal — goes through this object instead
		 * of calling the layout service from each component. A pending target
		 * state prevents duplicate `toggleSidebar()` calls before React commits
		 * `data-sidebar-collapsed` to `AppFrame`, replacing time-based
		 * throttling with an idempotent transition lock that resets as soon as
		 * the attribute mutates (with a two-frame fallback).
		 * @param ctx - the plugin context carrying `ctx.layout`.
		 * @param isMobile - predicate for the mobile drawer breakpoint.
		 * @returns the state reader, idempotent actions, and observer sync hook.
		 */
		function createSidebarController(ctx, isMobile) {
			let pendingCollapsed = null;
			let clearRaf = 0;

			const clearPending = () => {
				pendingCollapsed = null;
				if (clearRaf !== 0) {
					cancelAnimationFrame(clearRaf);
					clearRaf = 0;
				}
			};

			const scheduleFallbackClear = () => {
				if (clearRaf !== 0) cancelAnimationFrame(clearRaf);
				if (typeof requestAnimationFrame !== 'function') {
					pendingCollapsed = null;
					return;
				}
				clearRaf = requestAnimationFrame(() => {
					clearRaf = requestAnimationFrame(() => {
						clearRaf = 0;
						pendingCollapsed = null;
					});
				});
			};

			const isDomCollapsed = () => {
				const frame = frameElement();
				return frame === null || frame === undefined || frame.hasAttribute('data-sidebar-collapsed');
			};

			const isCollapsed = () => (pendingCollapsed !== null ? pendingCollapsed : isDomCollapsed());

			const toggle = () => {
				const nextCollapsed = !isCollapsed();
				// On mobile, never open an invisible left drawer behind a fullscreen right panel.
				if (!nextCollapsed && isMobile() && isRightbarFullscreen()) return;
				pendingCollapsed = nextCollapsed;
				scheduleFallbackClear();
				ctx.layout.toggleSidebar();
			};

			/**
			 * Collapse only when the effective state (pending or committed DOM)
			 * says the sidebar is open.
			 * @returns whether this call requested a collapse.
			 */
			const collapseIfOpen = () => {
				if (isCollapsed()) return false;
				pendingCollapsed = true;
				scheduleFallbackClear();
				ctx.layout.toggleSidebar();
				return true;
			};

			const notifyAttributeChange = () => {
				clearPending();
			};

			return { isCollapsed, isDomCollapsed, toggle, collapseIfOpen, notifyAttributeChange, dispose: clearPending };
		}

		/**
		 * The reopen control, rendered in two seats: the conversation header's
		 * leading seat (before the Session title) and, as a frame-level
		 * fallback, the `shell.overlay` list. The frame fully hides the
		 * collapsed rail, so one of these is the resident reopen affordance —
		 * the header seat whenever a conversation header exists, the fallback
		 * whenever the main view has no conversation header. The CSS keeps both
		 * display:none unless the sidebar is fully hidden and hides the
		 * fallback while the header seat exists, so exactly one toggle is
		 * visible in any state. Both are therefore only ever seen in the
		 * collapsed state, so their accessible name and tooltip carry the
		 * static "open" phrasing. `t` arrives as a slot prop through each
		 * registration's `locale` option.
		 * @param props - slot props plus the controller, the shortcut catalog
		 * API, and whether this instance is the frame-level fallback.
		 * @returns the reopen toggle button.
		 */
		const FOCUSABLE_SEL = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
		const POPUP_OR_MODAL_SEL = '[role="dialog"][aria-modal="true"], [role="alertdialog"], [role="menu"], [data-shortcut-modal]';
		const MODAL_SEL = '[role="dialog"][aria-modal="true"], [role="alertdialog"], [data-shortcut-modal]';

		/**
		 * Check whether an element is rendered and keyboard-focusable.
		 * @param el - candidate element.
		 * @returns true when visible and not hidden/inert.
		 */
		function isElementVisible(el) {
			if (!(el instanceof HTMLElement) || !el.isConnected || el.inert) return false;
			const cs = getComputedStyle(el);
			return cs.display !== 'none' && cs.visibility !== 'hidden';
		}

		/**
		 * Locate the visible sidebar collapse toggle inside `SidebarRoot` so
		 * opening the mobile drawer focuses the visually first control even
		 * when `hideBrand` is `never` (where `order: -1` places it before the
		 * DOM-first brand button).
		 * @param root - SidebarRoot element.
		 * @returns the visible toggle button, or null if unavailable.
		 */
		function visibleSidebarDragToggle(root) {
			if (!(root instanceof HTMLElement)) return null;
			try {
				for (const candidate of root.querySelectorAll('div[data-window-drag] > button:not([disabled])')) {
					const parent = candidate.parentElement;
					if (parent instanceof HTMLElement && isElementVisible(parent) && isSidebarDragToggle(candidate) && isElementVisible(candidate)) {
						return candidate;
					}
				}
			} catch {
				return null;
			}
			return null;
		}

		/**
		 * Find the first visible focusable descendant inside a container.
		 * @param container - root element to search.
		 * @returns the first focusable HTMLElement, or null.
		 */
		function firstFocusableElement(container) {
			if (!(container instanceof HTMLElement)) return null;
			for (const candidate of container.querySelectorAll(FOCUSABLE_SEL)) {
				if (isElementVisible(candidate)) return candidate;
			}
			return null;
		}

		/**
		 * Locate the currently visible reopen `.shide-toggle` inside AppFrame.
		 * @param frame - AppFrame element.
		 * @returns the visible reopen toggle button, or null.
		 */
		function visibleReopenToggle(frame) {
			if (!(frame instanceof HTMLElement)) return null;
			for (const candidate of frame.querySelectorAll('.shide-toggle')) {
				if (isElementVisible(candidate)) return candidate;
			}
			return null;
		}

		/**
		 * Collect AppFrame sibling regions covered by the fullscreen mobile drawer.
		 * @param frame - AppFrame element.
		 * @returns list of sibling elements behind the drawer.
		 */
		function coveredFrameSiblings(frame) {
			if (!(frame instanceof HTMLElement)) return [];
			const targets = [];
			for (const child of frame.children) {
				if (!(child instanceof HTMLElement)) continue;
				if (child.querySelector('[data-slot="sidebar"]') !== null) continue;
				targets.push(child);
			}
			return targets;
		}

		function SidebarToggle({ controller, t, shortcutApi, fallback }) {
			const rows = React.useSyncExternalStore(shortcutApi.subscribe, shortcutApi.getSnapshot);
			const shortcut = rows.find((row) => row !== null && row !== undefined && row.id === 'sidebar.left.toggle');
			const keys = Array.isArray(shortcut?.keys) ? shortcut.keys : [];
			const title = keys.length > 0 ? `${t('open')} (${keys.join('+')})` : t('open');
			const button = h('button', {
				type: 'button',
				className: fallback === true ? 'shide-toggle shide-fallback' : 'shide-toggle',
				title: HostTooltip === null ? title : undefined,
				'aria-label': t('open'),
				'aria-keyshortcuts': typeof shortcut?.aria === 'string' ? shortcut.aria : undefined,
				onClick: () => {
					controller.toggle();
				}
			}, h('svg', {
				viewBox: '0 0 16 16',
				width: 16,
				height: 16,
				fill: 'none',
				'aria-hidden': true,
				strokeWidth: 1
			}, h('path', {
				d: 'M13.5 1.5H2.5C1.94772 1.5 1.5 1.94772 1.5 2.5V13.5C1.5 14.0523 1.94772 14.5 2.5 14.5H13.5C14.0523 14.5 14.5 14.0523 14.5 13.5V2.5C14.5 1.94772 14.0523 1.5 13.5 1.5Z',
				stroke: 'currentColor'
			}), h('path', {
				d: 'M5.5 1.5V14.5',
				stroke: 'currentColor'
			})));
			if (HostTooltip === null) return button;
			return h(HostTooltip, {
				label: t('open'),
				shortcutKeys: keys,
				delayMs: 500,
				side: 'bottom'
			}, button);
		}

		/** Storage key for the configurable brand visibility preference. */
		const HIDE_BRAND_STORAGE_KEY = 'mobile-sidebar.hideBrand';
		const HIDE_BRAND_MODES = ['auto', 'always', 'never'];

		/**
		 * Check whether the host is running inside the Windows custom titlebar
		 * shell (whose `position: fixed` sidebar toggles stay mounted inside
		 * `SidebarRoot` even when collapsed).
		 * @returns true on the Windows custom titlebar shell.
		 */
		function isWindowsTitlebar() {
			const root = typeof document !== 'undefined' ? document.documentElement : null;
			return root !== null && root !== undefined && typeof root.hasAttribute === 'function' && root.hasAttribute('data-windows-titlebar');
		}

		/**
		 * Check whether the host is running inside a desktop shell whose own
		 * window chrome owns the sidebar toggle and brand row (macOS darwin or
		 * Windows custom titlebar).
		 * @returns true on desktop darwin / windows-titlebar shells.
		 */
		function isDesktopShell() {
			const root = typeof document !== 'undefined' ? document.documentElement : null;
			if (root === null || root === undefined) return false;
			return root.dataset?.platform === 'darwin' || isWindowsTitlebar();
		}

		/**
		 * Resolve whether the sidebar brand slots should be shadowed for a
		 * given preference mode.
		 * @param mode - `'auto' | 'always' | 'never'`.
		 * @returns true when empty brand placeholders should be registered.
		 */
		function shouldHideBrand(mode) {
			if (mode === 'never') return false;
			if (mode === 'always') return true;
			return !isDesktopShell();
		}

		/**
		 * Lightweight external store for the `hideBrand` preference, backed by
		 * `localStorage` when available so Plugin Manager changes apply live.
		 * @returns store with `getSnapshot`, `subscribe`, and `setMode`.
		 */
		function createHideBrandStore() {
			const readStored = () => {
				try {
					const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(HIDE_BRAND_STORAGE_KEY) : null;
					return HIDE_BRAND_MODES.includes(raw) ? raw : 'auto';
				} catch {
					return 'auto';
				}
			};
			let mode = readStored();
			const listeners = new Set();
			return {
				getSnapshot: () => mode,
				subscribe: (listener) => {
					listeners.add(listener);
					return () => {
						listeners.delete(listener);
					};
				},
				setMode: (next) => {
					if (!HIDE_BRAND_MODES.includes(next) || next === mode) return;
					mode = next;
					try {
						if (typeof localStorage !== 'undefined') localStorage.setItem(HIDE_BRAND_STORAGE_KEY, next);
					} catch {
						// Ignore storage restrictions in private / sandboxed contexts.
					}
					for (const listener of listeners) listener();
				}
			};
		}

		/**
		 * Bundle configuration view rendered on the Plugin Manager detail page
		 * via `plugins.bundle.config` (`key: 'mobile-sidebar'`).
		 * @param props - slot props (`t`) plus the `hideBrandStore`.
		 * @returns the configuration control.
		 */
		function BundleConfigPanel({ t, hideBrandStore }) {
			const mode = React.useSyncExternalStore(hideBrandStore.subscribe, hideBrandStore.getSnapshot);
			return h('div', { className: 'shide-config' }, h('div', { className: 'shide-config-meta' }, h('label', {
				className: 'shide-config-label',
				htmlFor: 'shide-hide-brand-select'
			}, t('config.hideBrand.label')), h('span', { className: 'shide-config-desc' }, t('config.hideBrand.desc'))), h('select', {
				id: 'shide-hide-brand-select',
				className: 'shide-config-select',
				value: mode,
				onChange: (event) => {
					hideBrandStore.setMode(event.target.value);
				}
			}, HIDE_BRAND_MODES.map((value) => h('option', { key: value, value }, t(`config.hideBrand.${value}`)))));
		}

		/**
		 * The empty brand occupants. The official build registers its fish
		 * mark and wordmark into `sidebar.brand.mark` / `sidebar.brand.name`
		 * at the default priority; single-slot entries with a lower priority
		 * render instead ("lowest renders"), so these registrations shadow
		 * both without touching the surrounding brand-row controls.
		 * Rendering an element (not null) keeps the slots' shipped fallbacks
		 * from applying. The name occupant carries a marker class so the
		 * leftover identity button (which contains the name slot, unlike the
		 * collapsed rail's mark badge) can be removed from flow and the Web
		 * drag row collapsed onto the New Session row via `:has()`.
		 * @returns an empty, non-interactive placeholder.
		 */
		function EmptyBrandMark() {
			return h('span', { 'aria-hidden': true, className: 'shide-empty-mark' });
		}

		/**
		 * The empty name occupant; see EmptyBrandMark for the shadowing
		 * strategy and the marker's purpose.
		 * @returns an empty, non-interactive placeholder.
		 */
		function EmptyBrandName() {
			return h('span', { 'aria-hidden': true, className: 'shide-empty-name' });
		}

		/**
		 * Optional shortcut catalog bridge. Keeps the plugin loadable even when
		 * `ctx.shortcuts` is unavailable (falling back to `FALLBACK_CATALOG`),
		 * and binds reactively whenever the shortcuts service mounts or reloads.
		 * @param ctx - plugin context.
		 * @returns `useSyncExternalStore`-compatible shortcut catalog adapter.
		 */
		function createShortcutApi(ctx) {
			let activeCatalog = FALLBACK_CATALOG;
			const listeners = new Set();
			let unsubCatalog = null;
			const notify = () => {
				for (const listener of listeners) listener();
			};
			const bindCatalog = (catalog) => {
				if (typeof unsubCatalog === 'function') {
					unsubCatalog();
					unsubCatalog = null;
				}
				activeCatalog = catalog !== null && catalog !== undefined && typeof catalog.getSnapshot === 'function' && typeof catalog.subscribe === 'function' ? catalog : FALLBACK_CATALOG;
				if (listeners.size > 0 && activeCatalog !== FALLBACK_CATALOG) {
					unsubCatalog = activeCatalog.subscribe(notify);
				}
				notify();
			};
			if (typeof ctx.inject === 'function') {
				ctx.inject(['shortcuts'], (scope) => {
					scope.effect(() => {
						bindCatalog(scope.shortcuts?.catalog);
						return () => {
							bindCatalog(null);
						};
					}, 'mobile-sidebar: optional shortcuts');
				});
			} else {
				const initial = typeof ctx.get === 'function' ? ctx.get('shortcuts') : ctx.shortcuts;
				bindCatalog(initial?.catalog);
			}
			return {
				subscribe: (listener) => {
					listeners.add(listener);
					if (listeners.size === 1 && activeCatalog !== FALLBACK_CATALOG && unsubCatalog === null) {
						unsubCatalog = activeCatalog.subscribe(notify);
					}
					return () => {
						listeners.delete(listener);
						if (listeners.size === 0 && typeof unsubCatalog === 'function') {
							unsubCatalog();
							unsubCatalog = null;
						}
					};
				},
				getSnapshot: () => activeCatalog.getSnapshot()
			};
		}

		return {
			inject: ['slots', 'layout', 'locale'],
			apply(ctx) {
				ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'mobile-sidebar: dictionary');
				ctx.effect(() => {
					const tag = document.createElement('style');
					tag.dataset.plugin = 'mobile-sidebar';
					tag.dataset.pluginCss = 'mobile-sidebar/mobile-sidebar.css';
					tag.textContent = CSS;
					document.head.appendChild(tag);
					return () => {
						tag.remove();
					};
				}, 'mobile-sidebar: frame styles');
				const shortcutApi = createShortcutApi(ctx);
				const mobile = typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(MOBILE_QUERY) : null;
				const isMobile = () => {
					const frame = frameElement();
					if (frame !== null && frame.hasAttribute('data-shide-frame')) {
						return frame.hasAttribute('data-shide-mobile');
					}
					return mobile !== null && mobile.matches;
				};
				const controller = createSidebarController(ctx, isMobile);
				ctx.effect(() => () => controller.dispose(), 'mobile-sidebar: controller cleanup');
				const hideBrandStore = createHideBrandStore();
				/**
				 * Dismiss the mobile drawer idempotently when open. Pending
				 * state inside `controller` collapses concurrent triggers
				 * (e.g. capture click + panelInfo change) into one toggle.
				 */
				const dismissDrawer = () => {
					if (!isMobile()) return;
					controller.collapseIfOpen();
				};
				ctx.effect(() => ctx.slots.inject('conversation.header.leading', () => ctx.slots.register({
					name: 'conversation.header.leading',
					locale: NS
				}, (props) => h(SidebarToggle, { ...props, controller, shortcutApi }))), 'mobile-sidebar: header toggle');
				ctx.effect(() => ctx.slots.inject('shell.overlay', () => ctx.slots.register({
					name: 'shell.overlay',
					id: 'mobile-sidebar.reopen',
					order: -100,
					locale: NS
				}, (props) => h(SidebarToggle, { ...props, controller, shortcutApi, fallback: true }))), 'mobile-sidebar: fallback toggle');
				ctx.effect(() => ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
					name: 'plugins.bundle.config',
					key: 'mobile-sidebar',
					locale: NS
				}, (props) => h(BundleConfigPanel, { ...props, hideBrandStore }))), 'mobile-sidebar: plugin manager config');
				ctx.effect(() => {
					let disposeMark = null;
					let disposeName = null;
					const syncBrandSlots = () => {
						const hide = shouldHideBrand(hideBrandStore.getSnapshot());
						if (hide) {
							if (disposeMark === null) {
								disposeMark = ctx.slots.inject('sidebar.brand.mark', () => ctx.slots.register({
									name: 'sidebar.brand.mark',
									priority: -1
								}, EmptyBrandMark));
							}
							if (disposeName === null) {
								disposeName = ctx.slots.inject('sidebar.brand.name', () => ctx.slots.register({
									name: 'sidebar.brand.name',
									priority: -1
								}, EmptyBrandName));
							}
						} else {
							if (typeof disposeMark === 'function') disposeMark();
							if (typeof disposeName === 'function') disposeName();
							disposeMark = null;
							disposeName = null;
						}
					};
					syncBrandSlots();
					const off = hideBrandStore.subscribe(syncBrandSlots);
					return () => {
						off();
						if (typeof disposeMark === 'function') disposeMark();
						if (typeof disposeName === 'function') disposeName();
						disposeMark = null;
						disposeName = null;
					};
				}, 'mobile-sidebar: brand slot visibility');
				ctx.effect(() => {
					let attachedFrame = null;
					let attachedClickTarget = null;
					let cachedSidebarWidth = 0;
					let bootstrapObserver = null;
					let parentObserver = null;
					let inertSidebar = null;
					const inertCovered = new Set();
					const clearSidebarInert = () => {
						if (inertSidebar !== null) {
							inertSidebar.inert = false;
							inertSidebar.removeAttribute('aria-hidden');
							inertSidebar = null;
						}
					};
					const clearCoveredInert = () => {
						for (const el of inertCovered) {
							el.inert = false;
							el.removeAttribute('aria-hidden');
						}
						inertCovered.clear();
					};
					const syncAccessibility = (frame, manageFocus) => {
						const collapsed = frame.hasAttribute('data-sidebar-collapsed');
						const rightbarCollapsed = frame.hasAttribute('data-rightbar-collapsed');
						const fullyHidden = collapsed && rightbarCollapsed;
						const mobileDrawerOpen = isMobile() && !collapsed && rightbarCollapsed && !frame.hasAttribute('data-rightbar-fullscreen');
						const root = sidebarRootElement(frame);
						if (fullyHidden) {
							clearCoveredInert();
							const windowsTitlebar = isWindowsTitlebar();
							if (windowsTitlebar) clearSidebarInert();
							else if (inertSidebar !== null && inertSidebar !== root) clearSidebarInert();
							if (manageFocus && document.querySelector(MODAL_SEL) === null) {
								const active = document.activeElement;
								const focusInSidebar = root instanceof HTMLElement && active instanceof Node && root.contains(active);
								if (focusInSidebar || active === null || active === document.body || isMobile()) {
									const leading = !frame.hasAttribute('data-rightbar-fullscreen') ? frame.querySelector('[data-shell-leading]') : null;
									const reopen = visibleReopenToggle(frame)
										?? (windowsTitlebar ? visibleSidebarDragToggle(root) : null)
										?? (leading instanceof HTMLElement && isElementVisible(leading) ? firstFocusableElement(leading) : null);
									reopen?.focus({ preventScroll: true });
								}
							}
							if (!windowsTitlebar && root instanceof HTMLElement) {
								root.inert = true;
								root.setAttribute('aria-hidden', 'true');
								inertSidebar = root;
							}
						} else if (mobileDrawerOpen) {
							clearSidebarInert();
							if (manageFocus && root instanceof HTMLElement) {
								const target = visibleSidebarDragToggle(root) ?? firstFocusableElement(root) ?? root;
								if (target === root && !root.hasAttribute('tabindex')) root.setAttribute('tabindex', '-1');
								target.focus({ preventScroll: true });
							}
							const covered = coveredFrameSiblings(frame);
							for (const el of [...inertCovered]) {
								if (!covered.includes(el)) {
									el.inert = false;
									el.removeAttribute('aria-hidden');
									inertCovered.delete(el);
								}
							}
							for (const el of covered) {
								el.inert = true;
								el.setAttribute('aria-hidden', 'true');
								inertCovered.add(el);
							}
						} else {
							clearSidebarInert();
							clearCoveredInert();
						}
					};
					const onSidebarCaptureClick = (event) => {
						if (!isMobile() || controller.isCollapsed()) return;
						if (event.button !== 0 || event.detail > 1) return;
						if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
						const root = sidebarRootElement(attachedFrame);
						if (!isSidebarNavigationTarget(event.target, root)) return;
						queueMicrotask(() => {
							if (!event.defaultPrevented) dismissDrawer();
						});
					};
					const frameObserver = new MutationObserver((records) => {
						for (const record of records) {
							const frame = record.target;
							if (!(frame instanceof HTMLElement)) continue;
							if (record.attributeName === 'data-sidebar-collapsed') {
								controller.notifyAttributeChange();
								if (frame.hasAttribute('data-sidebar-collapsed')) {
									const root = sidebarRootElement(frame);
									const width = readSidebarWidth(root, cachedSidebarWidth);
									if (width > 0) {
										cachedSidebarWidth = width;
										frame.style.setProperty('--shide-sidebar-width', `${width}px`);
									}
									syncAccessibility(frame, true);
								} else if (isMobile() && frame.hasAttribute('data-rightbar-fullscreen')) {
									// Guard against external triggers (e.g. sidebar.left.toggle shortcut)
									// opening an invisible drawer beneath a fullscreen right panel.
									controller.collapseIfOpen();
								} else {
									syncAccessibility(frame, true);
								}
							} else if (record.attributeName === 'data-rightbar-fullscreen') {
								if (isMobile() && frame.hasAttribute('data-rightbar-fullscreen') && !frame.hasAttribute('data-sidebar-collapsed')) {
									controller.collapseIfOpen();
								} else {
									syncAccessibility(frame, false);
								}
							} else if (record.attributeName === 'data-rightbar-collapsed') {
								syncAccessibility(frame, false);
							}
						}
					});
					const syncFrameMetrics = (frame, observedWidth) => {
						const width = observedWidth > 0 ? observedWidth : frame.getBoundingClientRect().width;
						if (width > 0) {
							if (width < MOBILE_BREAKPOINT) frame.setAttribute('data-shide-mobile', '');
							else frame.removeAttribute('data-shide-mobile');
						} else if (mobile !== null) {
							if (mobile.matches) frame.setAttribute('data-shide-mobile', '');
							else frame.removeAttribute('data-shide-mobile');
						}
						if (!frame.hasAttribute('data-sidebar-collapsed')) {
							const root = sidebarRootElement(frame);
							if (root instanceof HTMLElement) {
								const inlineWidth = parseFloat(root.style.width);
								if (Number.isFinite(inlineWidth) && inlineWidth > 0) {
									cachedSidebarWidth = Math.round(inlineWidth);
								}
							}
						}
						syncAccessibility(frame, false);
					};
					const resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver((entries) => {
						for (const entry of entries) {
							if (entry.target === attachedFrame) {
								const width = entry.borderBoxSize?.[0]?.inlineSize ?? entry.contentRect.width;
								syncFrameMetrics(attachedFrame, width);
							}
						}
					}) : null;
					const detachFrame = () => {
						frameObserver.disconnect();
						resizeObserver?.disconnect();
						clearSidebarInert();
						clearCoveredInert();
						if (attachedClickTarget !== null) {
							attachedClickTarget.removeEventListener('click', onSidebarCaptureClick, true);
							attachedClickTarget = null;
						}
						if (parentObserver !== null) {
							parentObserver.disconnect();
							parentObserver = null;
						}
						if (attachedFrame !== null) {
							attachedFrame.removeAttribute('data-shide-frame');
							attachedFrame.removeAttribute('data-shide-mobile');
							attachedFrame.style.removeProperty('--shide-sidebar-width');
							attachedFrame = null;
						}
					};
					const attachFrame = (frame) => {
						if (attachedFrame === frame) return;
						detachFrame();
						attachedFrame = frame;
						frame.setAttribute('data-shide-frame', '');
						syncFrameMetrics(frame, 0);
						frameObserver.observe(frame, { attributes: true, attributeFilter: ['data-sidebar-collapsed', 'data-rightbar-collapsed', 'data-rightbar-fullscreen'] });
						resizeObserver?.observe(frame);
						attachedClickTarget = frame.querySelector('[data-slot="sidebar"]') ?? frame.firstElementChild;
						if (attachedClickTarget !== null) {
							attachedClickTarget.addEventListener('click', onSidebarCaptureClick, true);
						}
						if (bootstrapObserver !== null) {
							bootstrapObserver.disconnect();
							bootstrapObserver = null;
						}
						if (frame.parentElement !== null) {
							parentObserver = new MutationObserver(() => {
								if (attachedFrame !== null && !attachedFrame.isConnected) {
									detachFrame();
									armBootstrap();
								}
							});
							parentObserver.observe(frame.parentElement, { childList: true });
						}
					};
					const armBootstrap = () => {
						const found = frameElement();
						if (found !== null) {
							attachFrame(found);
							return;
						}
						if (bootstrapObserver !== null) return;
						const mount = document.body === null || document.body === undefined ? document.documentElement : document.body;
						bootstrapObserver = new MutationObserver(() => {
							const candidate = frameElement();
							if (candidate !== null) attachFrame(candidate);
						});
						bootstrapObserver.observe(mount, { childList: true, subtree: true });
					};
					armBootstrap();
					return () => {
						if (bootstrapObserver !== null) {
							bootstrapObserver.disconnect();
							bootstrapObserver = null;
						}
						detachFrame();
					};
				}, 'mobile-sidebar: frame geometry, accessibility, width capture, and drawer click dismissal');
				ctx.effect(() => {
					const onKeyDown = (event) => {
						if (event.key !== 'Escape' || event.defaultPrevented) return;
						if (!isMobile() || controller.isCollapsed()) return;
						if (document.querySelector(POPUP_OR_MODAL_SEL) !== null) return;
						const active = document.activeElement;
						if (active instanceof HTMLElement && active.matches('input, textarea, select, [contenteditable="true"]')) return;
						event.preventDefault();
						controller.collapseIfOpen();
					};
					document.addEventListener('keydown', onKeyDown);
					return () => {
						document.removeEventListener('keydown', onKeyDown);
					};
				}, 'mobile-sidebar: escape key drawer dismissal');
				ctx.effect(() => {
					const panelInfo = ctx.layout?.panelInfo;
					if (panelInfo === null || panelInfo === undefined || typeof panelInfo.subscribe !== 'function' || typeof panelInfo.getSnapshot !== 'function') return;
					let activePanelId = panelInfo.getSnapshot().activePanelId;
					const off = panelInfo.subscribe(() => {
						const next = panelInfo.getSnapshot().activePanelId;
						if (next === activePanelId) return;
						activePanelId = next;
						if (next !== null) dismissDrawer();
					});
					return () => {
						off();
					};
				}, 'mobile-sidebar: dismiss drawer on panel navigation');
				ctx.effect(() => {
					if (document.body === null || document.body === undefined) return;
					let activeModal = null;
					let activeNavList = null;
					let navObserver = null;
					let navResizeObserver = null;
					let scrollRaf = 0;
					const isMobileViewport = () => (mobile !== null ? mobile.matches : typeof window !== 'undefined' && window.innerWidth < MOBILE_BREAKPOINT);
					const cancelScroll = () => {
						if (scrollRaf !== 0 && typeof cancelAnimationFrame === 'function') {
							cancelAnimationFrame(scrollRaf);
							scrollRaf = 0;
						}
					};
					const onNavScroll = () => {
						if (activeNavList !== null) {
							syncSettingsNavFade(activeNavList, isMobileViewport());
						}
					};
					const scheduleTabSync = (modal, instant) => {
						if (!isMobileViewport()) {
							if (activeNavList !== null) syncSettingsNavFade(activeNavList, false);
							return;
						}
						cancelScroll();
						if (typeof requestAnimationFrame === 'function') {
							scrollRaf = requestAnimationFrame(() => {
								scrollRaf = 0;
								if (activeModal === modal && isMobileViewport()) {
									scrollActiveSettingsTab(modal, instant);
								}
							});
						} else {
							scrollActiveSettingsTab(modal, instant);
						}
					};
					const detachModal = () => {
						cancelScroll();
						if (navObserver !== null) {
							navObserver.disconnect();
							navObserver = null;
						}
						if (navResizeObserver !== null) {
							navResizeObserver.disconnect();
							navResizeObserver = null;
						}
						if (activeNavList !== null) {
							activeNavList.removeEventListener('scroll', onNavScroll);
							syncSettingsNavFade(activeNavList, false);
							activeNavList = null;
						}
						activeModal = null;
					};
					const attachModal = (modal) => {
						if (!modal.isConnected || activeModal === modal) return;
						detachModal();
						activeModal = modal;
						const navList = settingsNavList(modal);
						if (navList !== null) {
							activeNavList = navList;
							navList.addEventListener('scroll', onNavScroll, { passive: true });
							navObserver = new MutationObserver(() => {
								scheduleTabSync(modal, false);
							});
							navObserver.observe(navList, {
								attributes: true,
								attributeFilter: ['aria-current'],
								childList: true,
								subtree: true
							});
							if (typeof ResizeObserver === 'function') {
								navResizeObserver = new ResizeObserver(() => {
									scheduleTabSync(modal, true);
								});
								navResizeObserver.observe(navList);
							}
						}
						scheduleTabSync(modal, true);
					};
					const initialModal = document.querySelector(SETTINGS_MODAL_SEL);
					if (initialModal instanceof HTMLElement && initialModal.isConnected) attachModal(initialModal);
					const modalObserver = new MutationObserver((records) => {
						let mountedModal = null;
						for (const record of records) {
							for (const node of record.addedNodes) {
								const modal = findSettingsModal(node);
								if (modal !== null && modal.isConnected) {
									mountedModal = modal;
								}
							}
						}
						if (mountedModal !== null) {
							dismissDrawer();
							attachModal(mountedModal);
						} else if (activeModal !== null && !activeModal.isConnected) {
							detachModal();
						}
					});
					modalObserver.observe(document.body, { childList: true });
					const onMobileChange = (event) => {
						if (activeModal === null) return;
						if (event.matches) {
							scheduleTabSync(activeModal, true);
						} else if (activeNavList !== null) {
							cancelScroll();
							syncSettingsNavFade(activeNavList, false);
						}
					};
					if (mobile !== null && typeof mobile.addEventListener === 'function') {
						mobile.addEventListener('change', onMobileChange);
					}
					return () => {
						if (mobile !== null && typeof mobile.removeEventListener === 'function') {
							mobile.removeEventListener('change', onMobileChange);
						}
						modalObserver.disconnect();
						detachModal();
					};
				}, 'mobile-sidebar: settings modal mobile layout and drawer dismissal');
			}
		};
	}
});
