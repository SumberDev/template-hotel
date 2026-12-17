import { browser } from '$app/environment';

/** Kunci localStorage. HARUS sama dengan static/theme-init.js. */
export const SIDEBAR_KEY = 'sd-sidebar';
/** Breakpoint desktop (px), sama dengan `lg` Tailwind. */
export const DESKTOP_MIN = 1024;

let collapsed = $state(false);
let mobileOpen = $state(false);
let desktop = $state(true);

/**
 * State tata letak dashboard.
 * Desktop (>= 1024px): sidebar bisa diciutkan (disimpan). Mobile/tablet: drawer.
 */
export const ui = {
	get collapsed() {
		return collapsed;
	},
	get mobileOpen() {
		return mobileOpen;
	},
	get desktop() {
		return desktop;
	},
	/** Nilai data-state sidebar (dibaca QA): expanded/collapsed (desktop) atau open/closed (mobile). */
	get sidebarState() {
		if (desktop) return collapsed ? 'collapsed' : 'expanded';
		return mobileOpen ? 'open' : 'closed';
	},
	toggleSidebar() {
		if (desktop) ui.setCollapsed(!collapsed);
		else mobileOpen = !mobileOpen;
	},
	/** @param {boolean} value */
	setCollapsed(value) {
		collapsed = value;
		if (!browser) return;
		document.documentElement.dataset.sidebar = value ? 'collapsed' : 'expanded';
		try {
			localStorage.setItem(SIDEBAR_KEY, value ? 'collapsed' : 'expanded');
		} catch {
			/* abaikan */
		}
	},
	closeMobile() {
		mobileOpen = false;
	},
	init() {
		if (!browser) return;
		const mq = window.matchMedia(`(min-width: ${DESKTOP_MIN}px)`);
		desktop = mq.matches;
		mq.addEventListener('change', (e) => {
			desktop = e.matches;
			if (e.matches) mobileOpen = false;
		});
		collapsed = document.documentElement.dataset.sidebar === 'collapsed';
	}
};
