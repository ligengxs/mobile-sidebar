window.__ModuleLoader__.load({
	id: 'mobile-sidebar',
	factory(require) {
		const React = require('react');
		const h = React.createElement;

		/** Dictionary namespace owned by this plugin. */
		const NS = 'mobile-sidebar';
		/** Simplified Chinese dictionary (the key-set source of truth). */
		const zh = { open: '打开侧边栏' };
		/** English dictionary, checked complete against the zh key set. */
		const en = { open: 'Open sidebar' };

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
		 * view that has no conversation header — Plugin Manager, Settings,
		 * Automation and any future panel — where that header seat is not
		 * mounted. The fallback hides itself while the conversation header's
		 * own toggle is mounted (`[data-conversation-header-leading] .shide-toggle`)
		 * and while the right panel is fullscreen (that panel owns the screen
		 * and its own close control), so the two reopen controls never overlap
		 * and another plugin replacing `conversation.header.leading` cannot
		 * strand the user without a reopen control. Whenever the fallback is
		 * shown, the center column reserves 48px of top padding so the overlay
		 * button sits in its own strip above the panel's scrollport instead of
		 * covering page titles, back buttons, or scrolled content. The
		 * visibility rule outranks the base rule, so the platform guards need
		 * !important; the desktop shells keep their own window-chrome toggle
		 * (and the windows-titlebar one is fixed-position, always reachable).
		 *
		 * Both reopen controls render visibly only in the collapsed state, so
		 * their accessible name and tooltip are the static "open" phrasing.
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
		 * shape the right panel uses. The content's edge stays glued to the
		 * closing track edge in both directions, so the motion matches the
		 * right panel's rhythm. The width is captured at collapse-start by a
		 * MutationObserver on the frame's `data-sidebar-collapsed` attribute
		 * (published as the frame's CSS contract) and written back as the
		 * frame-level `--shide-sidebar-width` custom property; at that moment
		 * the sidebar still renders its wide layout with the inline width, so
		 * the read is exact, and the fixed pixel distance never retargets when
		 * the sidebar switches to rail layout at its 150ms settle point. The
		 * frame's track transition is armed unconditionally as well, keyed on
		 * the frame's inline grid-template-columns style hook and honoring the
		 * same dragging/instant/fullscreen guards the shipped rule uses. The
		 * shipped 150ms fade is kept — it masks the settle switch — and the
		 * rail-mode content that mounts at the settle point (when React clears
		 * the inline `width` style) is held invisible via `:not([style*="width"])`.
		 * The expand direction has no settle switch, so the content glides back
		 * in opaque with the root's fade-in keyframes disabled, exactly like
		 * the right panel's open.
		 *
		 * The brand-row toggle rules are split by layout mode: while the
		 * sidebar is in wide layout (`div[style*="width"]`), the sidebar's own
		 * toggle moves to the head of its brand row and aligns with the
		 * conversation header's toggle (the header button sits at x=20 with its
		 * center at y=25, while the shipped brand row places it at x=16, y=36,
		 * so shifting up 11px and right 4px aligns both across the boundary).
		 * When the right panel reserves a track and the frame falls back to the
		 * shipped 56px rail (`div:not([style*="width"])`), the offset stays off
		 * and the toggle's panel-left icon is kept visible so emptying
		 * `sidebar.brand.mark` never leaves an invisible rail button. The
		 * overlay fallback is pinned to the same x/y, so the fallback and the
		 * header control are the same target in different seats. The selector
		 * is scoped to `[data-slot="sidebar"]` and matches the shipped button
		 * by its panel-left icon path inside a drag-row div; the html guards
		 * keep desktop shells' own toggle chrome untouched.
		 *
		 * With both brand occupants empty, the identity button in the brand
		 * row would remain an invisible click target (the shipped row starts
		 * a new session when clicked) occupying the row's flex space, so the
		 * final rule holds it at visibility:hidden: the layout filler stays
		 * (keeping the toggle at the row head), but the row no longer traps
		 * clicks or exposes the empty control to assistive tech. The rule
		 * keys on the empty name occupant's marker class — only the identity
		 * button contains the name slot (the collapsed rail's mark badge does
		 * not), and a plain single-level :has() is used because nested
		 * :has() selectors are invalid and would drop the whole rule.
		 *
		 * Below 768px the sidebar clones the right dock's mobile presentation.
		 * The right panel derives fullscreen from the frame width
		 * (autoFullscreen = viewportWidth < 768), never takes a track in that
		 * state, and slides over the conversation at the full viewport width;
		 * on wider frames it pushes the center by reserving its track. The
		 * left column gets the same split here: on mobile the frame keeps the
		 * sidebar track at zero and the sidebar root becomes an overlay
		 * anchored to the frame's left edge at width:100vw — an explicit
		 * viewport width, exactly like the right panel's own width:100vw, so
		 * the overlay never depends on which ancestor happens to be the
		 * absolute containing block. The root is targeted through
		 * `div:has(> div[data-window-drag])` rather than as the column's first
		 * div child, because the slot system wraps the sidebar occupant in a
		 * `display:contents` div (inline `display: contents;`): that wrapper
		 * generates no box, so positioning it does nothing and the real root
		 * would stay inside the zero-width column, painted under the opaque
		 * center column. The drag-row parent is the real root at any wrapper
		 * depth. Closed, the overlay root is parked one full viewport width to
		 * the left with a delayed visibility flip and pointer-events:none, so
		 * the parked drawer can never intercept the header's reopen button;
		 * both desktop and mobile collapse rules target the real sidebar root
		 * beneath `[data-slot="sidebar"]`, so transform, visibility, and rail
		 * suppression act on the actual box rather than the boxless slot
		 * wrapper. At 768px and up the original track
		 * push and expanded width stay untouched. The threshold matches the right panel's own <768
		 * autoFullscreen rule; the shell draws no page scrollbar, so the
		 * viewport width and the frame width agree.
		 *
		 * On that same mobile layout, every navigation dismisses the drawer:
		 * the drawer covers the whole viewport there, so leaving it open
		 * would hide the main view just opened — a conversation or search
		 * result from the tree, a brand-new Session from the drawer's New
		 * session button or a Workspace row's action, and a global panel such
		 * as Plugins or Settings picked from the panel list. Rather than
		 * sniffing the many buttons that start a navigation (and the shipped
		 * row actions that stopPropagation, which a document listener never
		 * sees), the dismissal follows the two records the shell already
		 * publishes for exactly these transitions: `uiWorkspace.selection`
		 * (replaceMain / clearMain) and `ctx.layout.panelInfo` (selectPanel).
		 * One `dismissDrawer` handler serves both subscriptions, so a new
		 * surface that reports its navigation through either channel is
		 * covered without touching the drawer code. It acts only while the
		 * mobile breakpoint matches and the sidebar is open (read from the
		 * frame's published `data-sidebar-collapsed`), so desktop keeps the
		 * sidebar beside the view and a collapsed drawer never re-expands
		 * from a navigation. Notifications closer together than the settle
		 * window are folded into one dismissal, so a navigation that
		 * publishes on both records cannot toggle the drawer back open. The
		 * panel record is a subscription to the whole layout store, so the
		 * handler also compares `activePanelId` and ignores geometry-only
		 * notifications; otherwise the collapse write itself would re-enter
		 * the dismissal and toggle the drawer back open.
		 */
		const CSS = [
			'[data-sidebar-collapsed][data-rightbar-collapsed]{grid-template-columns:0px minmax(0px,1fr) minmax(0px,0px)!important}',
			'.shide-toggle{border-radius:var(--dsw-radius-sm);cursor:pointer;width:28px;height:28px;margin:0;padding:0;border:none;color:var(--dsw-alias-label-secondary);background:0 0;flex:none;justify-content:center;align-items:center;display:none;position:relative;font:inherit}',
			'.shide-toggle:hover{background:var(--dsw-alias-interactive-bg-hover)}',
			'.shide-toggle:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:-2px}',
			'[data-sidebar-collapsed][data-rightbar-collapsed] .shide-toggle{display:inline-flex}',
			'html[data-platform="darwin"] .shide-toggle,html[data-windows-titlebar] .shide-toggle{display:none!important}',
			'.shide-fallback{position:absolute;top:11px;left:20px}',
			'[data-sidebar-collapsed][data-rightbar-collapsed]:has([data-conversation-header-leading] .shide-toggle) .shide-fallback{display:none!important}',
			'[data-rightbar-fullscreen] .shide-fallback{display:none!important}',
			'html:not([data-platform="darwin"]):not([data-windows-titlebar]) [data-sidebar-collapsed][data-rightbar-collapsed]:not([data-rightbar-fullscreen]):not(:has([data-conversation-header-leading] .shide-toggle)) > div:has(> [data-slot="main"]){box-sizing:border-box;padding-top:48px}',
			'div[style*="grid-template-columns"]:not([data-dragging]):not([data-rightbar-instant]):not([data-rightbar-fullscreen]){transition:grid-template-columns var(--ds-transition-duration-slow) var(--ds-ease-in-out)}',
			'[data-slot="sidebar"] > div:has(> div[data-window-drag]){transition:transform var(--ds-transition-duration-slow) var(--ds-ease-in-out);animation:none}',
			'[data-sidebar-collapsed][data-rightbar-collapsed] > div:first-child [data-slot="sidebar"] > div:has(> div[data-window-drag]){transform:translateX(calc(-1 * var(--shide-sidebar-width, 280px)));visibility:hidden;pointer-events:none;transition:transform var(--ds-transition-duration-slow) var(--ds-ease-in-out),visibility 0s linear var(--ds-transition-duration-slow)}',
			'[data-sidebar-collapsed][data-rightbar-collapsed] > div:first-child [data-slot="sidebar"] > div:has(> div[data-window-drag]):not([style*="width"]) > *{opacity:0;animation:none}',
			'@media (prefers-reduced-motion:reduce){div[style*="grid-template-columns"]:not([data-dragging]):not([data-rightbar-instant]):not([data-rightbar-fullscreen]),[data-slot="sidebar"] > div:has(> div[data-window-drag]),[data-sidebar-collapsed][data-rightbar-collapsed] > div:first-child [data-slot="sidebar"] > div:has(> div[data-window-drag]){transition:none}}',
			'@media (max-width:767px){div[style*="grid-template-columns"][data-rightbar-collapsed]{grid-template-columns:0px minmax(0px,1fr) minmax(0px,0px)!important}div[style*="grid-template-columns"][data-rightbar-collapsed] > div:first-child{overflow:visible}div[style*="grid-template-columns"][data-rightbar-collapsed] > div:first-child [data-slot="sidebar"] > div:has(> div[data-window-drag]){position:absolute;top:0;bottom:0;left:0;width:100vw!important;z-index:20}div[style*="grid-template-columns"][data-rightbar-collapsed][data-sidebar-collapsed] > div:first-child [data-slot="sidebar"] > div:has(> div[data-window-drag]){transform:translateX(-100vw);pointer-events:none}html:not([data-platform="darwin"]):not([data-windows-titlebar]) div[style*="grid-template-columns"][data-rightbar-collapsed]:not([data-rightbar-fullscreen]):not(:has([data-conversation-header-leading] .shide-toggle)) > div:has(> [data-slot="main"]){box-sizing:border-box;padding-top:48px}}',
			'html:not([data-platform="darwin"]):not([data-windows-titlebar]) [data-slot="sidebar"] > div[style*="width"] > div[data-window-drag] > button:has(svg path[d="M5.5 1.5V14.5"]){order:-1;position:relative;top:-11px;left:4px}',
			'html:not([data-platform="darwin"]):not([data-windows-titlebar]) [data-slot="sidebar"] > div:not([style*="width"]) > div[data-window-drag] > button:has(.shide-empty-mark) svg:has(path[d="M5.5 1.5V14.5"]){display:inline}',
			'[data-slot="sidebar"] div[data-window-drag] > button:has(.shide-empty-name){visibility:hidden}'
		].join('\n');

		/** Stable empty catalog for the missing-service fallback. */
		const NO_ROWS = [];
		/** Fallback shortcut catalog API when the service is absent. */
		const FALLBACK_CATALOG = {
			subscribe: () => () => {},
			getSnapshot: () => NO_ROWS
		};

		/** Mobile breakpoint shared with the overlay rules and the right dock's autoFullscreen. */
		const MOBILE_QUERY = '(max-width: 767px)';

		/**
		 * The application frame: the element that publishes the sidebar track
		 * template inline, identified by the sidebar root's drag row anywhere
		 * beneath it (the slot system wraps the root in a display:contents
		 * div, so the drag row is the stable landmark at any wrapper depth).
		 * The frame carries `data-sidebar-collapsed` exactly while the
		 * sidebar is hidden; its absence means the column is open.
		 * @returns the frame element, or null before the shell mounts.
		 */
		function frameElement() {
			return document.querySelector('div[style*="grid-template-columns"]:has(div[data-window-drag])');
		}

		/**
		 * The one plugin-side entry point for changing the sidebar state. Every
		 * trigger this plugin owns — the header toggle, the frame-level
		 * fallback, and navigation dismissal — goes through this object instead
		 * of calling the layout service from each component. The published
		 * frame attribute is the read side, so the controller also agrees with
		 * triggers this plugin does not own (the shipped sidebar button, the
		 * keyboard shortcut, and the desktop window-chrome controls): they all
		 * write the same layout state and therefore publish the same attribute.
		 * `collapseIfOpen` is idempotent, which lets navigation-dismissal
		 * subscribers share it without toggling twice.
		 * @param ctx - the plugin context carrying `ctx.layout`.
		 * @returns the state reader and the two trigger actions.
		 */
		function createSidebarController(ctx) {
			/**
			 * @returns true while the frame reports the sidebar collapsed
			 * (also true before the shell mounts, when there is nothing to
			 * expand).
			 */
			const isCollapsed = () => {
				const frame = frameElement();
				return frame === null || frame === undefined || frame.hasAttribute('data-sidebar-collapsed');
			};
			const toggle = () => {
				ctx.layout.toggleSidebar();
			};
			/**
			 * Collapse only when the published state says the sidebar is open.
			 * @returns whether this call requested a collapse.
			 */
			const collapseIfOpen = () => {
				if (isCollapsed()) return false;
				ctx.layout.toggleSidebar();
				return true;
			};
			return { isCollapsed, toggle, collapseIfOpen };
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
		function SidebarToggle({ controller, t, shortcutApi, fallback }) {
			const rows = React.useSyncExternalStore(shortcutApi.subscribe, shortcutApi.getSnapshot);
			const shortcut = rows.find((row) => row !== null && row !== undefined && row.id === 'sidebar.left.toggle');
			const keys = Array.isArray(shortcut?.keys) ? shortcut.keys : [];
			const title = keys.length > 0 ? `${t('open')} (${keys.join('+')})` : t('open');
			return h('button', {
				type: 'button',
				className: fallback === true ? 'shide-toggle shide-fallback' : 'shide-toggle',
				title,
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
		 * collapsed rail's mark badge) can be neutralized with a plain
		 * single-level :has() selector.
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

		return {
			inject: ['slots', 'layout', 'locale', 'shortcuts'],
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
				const raw = ctx.shortcuts?.catalog;
				const shortcutApi = raw !== null && raw !== undefined && typeof raw.getSnapshot === 'function' && typeof raw.subscribe === 'function' ? {
					subscribe: (listener) => raw.subscribe(listener),
					getSnapshot: () => raw.getSnapshot()
				} : FALLBACK_CATALOG;
				const controller = createSidebarController(ctx);
				const mobile = typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(MOBILE_QUERY) : null;
				let dismissedAt = 0;
				/**
				 * The single dismissal handler for every navigation record. It
				 * is registered against both the Workspace selection store and
				 * the layout panel selection, so a navigation reported on
				 * either — or on both, in one interaction — collapses the
				 * drawer at most once per settle window.
				 */
				const dismissDrawer = () => {
					if (mobile === null || !mobile.matches) return;
					const now = Date.now();
					if (now - dismissedAt < 400) return;
					const frame = frameElement();
					if (frame === null || frame === undefined || frame.hasAttribute('data-sidebar-collapsed')) return;
					dismissedAt = now;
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
				ctx.effect(() => ctx.slots.inject('sidebar.brand.mark', () => ctx.slots.register({
					name: 'sidebar.brand.mark',
					priority: -1
				}, EmptyBrandMark)), 'mobile-sidebar: empty brand mark');
				ctx.effect(() => ctx.slots.inject('sidebar.brand.name', () => ctx.slots.register({
					name: 'sidebar.brand.name',
					priority: -1
				}, EmptyBrandName)), 'mobile-sidebar: empty brand name');
				ctx.effect(() => {
					const observer = new MutationObserver((records) => {
						for (const record of records) {
							const frame = record.target;
							if (!(frame instanceof Element) || !frame.hasAttribute('data-sidebar-collapsed')) continue;
							const dragRow = frame.querySelector(':scope > div:first-child div[data-window-drag]');
							const root = dragRow === null || dragRow === undefined ? null : dragRow.parentElement;
							const width = root === null || root === undefined ? 0 : root.getBoundingClientRect().width;
							if (width > 0) frame.style.setProperty('--shide-sidebar-width', `${Math.round(width)}px`);
						}
					});
					const mount = document.body === null || document.body === undefined ? document.documentElement : document.body;
					observer.observe(mount, { subtree: true, attributeFilter: ['data-sidebar-collapsed'] });
					return () => {
						observer.disconnect();
						frameElement()?.style.removeProperty('--shide-sidebar-width');
					};
				}, 'mobile-sidebar: sidebar width capture');
				ctx.effect(() => {
					const panelInfo = ctx.layout?.panelInfo;
					if (panelInfo === null || panelInfo === undefined || typeof panelInfo.subscribe !== 'function' || typeof panelInfo.getSnapshot !== 'function') return;
					let activePanelId = panelInfo.getSnapshot().activePanelId;
					const off = panelInfo.subscribe(() => {
						const next = panelInfo.getSnapshot().activePanelId;
						if (next === activePanelId) return;
						activePanelId = next;
						dismissDrawer();
					});
					return () => {
						off();
					};
				}, 'mobile-sidebar: dismiss drawer on panel navigation');
				ctx.inject(['uiWorkspace'], (scope) => {
					const selection = scope.uiWorkspace?.selection;
					if (selection === null || selection === undefined || typeof selection.subscribe !== 'function') return;
					scope.effect(() => {
						const off = selection.subscribe(dismissDrawer);
						return () => {
							off();
						};
					}, 'mobile-sidebar: dismiss drawer on workspace navigation');
				});
			}
		};
	}
});
