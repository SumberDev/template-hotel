import { browser } from '$app/environment';

/** Kunci localStorage. HARUS sama dengan static/theme-init.js. */
export const THEME_KEY = 'sd-theme';

/** @typedef {'light' | 'dark' | 'system'} ThemeMode */

let mode = $state(/** @type {ThemeMode} */ ('system'));
let systemDark = $state(false);

function apply() {
	if (!browser) return;
	const root = document.documentElement;
	root.classList.toggle('dark', theme.dark);
	root.style.colorScheme = theme.dark ? 'dark' : 'light';
	root.dataset.theme = mode;
}

/**
 * Store tema: light / dark / system (mengikuti OS). Disimpan di localStorage.
 * Kelas `dark` dipasang di <html>; tanpa flash karena static/theme-init.js
 * sudah memasangnya sebelum halaman tampil.
 */
export const theme = {
	get mode() {
		return mode;
	},
	get dark() {
		return mode === 'dark' || (mode === 'system' && systemDark);
	},
	/** @param {ThemeMode} next */
	set(next) {
		if (next !== 'light' && next !== 'dark' && next !== 'system') return;
		mode = next;
		try {
			localStorage.setItem(THEME_KEY, next);
		} catch {
			/* mode privat: abaikan */
		}
		apply();
	},
	/** Ganti terang <-> gelap (dipakai tombol di navbar). */
	toggle() {
		theme.set(theme.dark ? 'light' : 'dark');
	},
	init() {
		if (!browser) return;
		const mq = window.matchMedia('(prefers-color-scheme: dark)');
		systemDark = mq.matches;
		mq.addEventListener('change', (e) => {
			systemDark = e.matches;
			apply();
		});
		let saved = null;
		try {
			saved = localStorage.getItem(THEME_KEY);
		} catch {
			/* abaikan */
		}
		mode = saved === 'light' || saved === 'dark' ? saved : 'system';
		apply();
	}
};
