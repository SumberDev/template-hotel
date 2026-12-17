import { browser } from '$app/environment';
import id from './id.json';
import en from './en.json';

/** Kunci localStorage. HARUS sama dengan static/theme-init.js. */
export const LANG_KEY = 'sd-lang';
export const LOCALES = /** @type {const} */ (['id', 'en']);
export const DEFAULT_LOCALE = 'id';

/** @typedef {typeof LOCALES[number]} Locale */

/** @type {Record<Locale, Record<string, any>>} */
const dicts = { id, en };

let current = $state(/** @type {Locale} */ (DEFAULT_LOCALE));

/** @param {Record<string, any>} dict @param {string} key */
function lookup(dict, key) {
	let node = dict;
	for (const part of key.split('.')) {
		if (node == null || typeof node !== 'object') return undefined;
		node = node[part];
	}
	return node;
}

/**
 * Terjemahkan kunci bertitik, mis. t('nav.dashboard') atau t('table.showing', { from: 1, to: 10, total: 50 }).
 * Reaktif: ikut berubah saat bahasa diganti. Kunci yang hilang tampil apa adanya (dan gagal QA).
 * @param {string} key
 * @param {Record<string, string | number>} [vars]
 * @returns {string}
 */
export function t(key, vars) {
	let value = lookup(dicts[current], key);
	if (typeof value !== 'string') value = lookup(dicts[DEFAULT_LOCALE], key);
	if (typeof value !== 'string') return key;
	if (!vars) return value;
	return value.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m));
}

/**
 * Ambil array/objek dari kamus (mis. daftar FAQ). Kembalikan [] bila tidak ada.
 * @param {string} key
 * @returns {any}
 */
export function tm(key) {
	const value = lookup(dicts[current], key) ?? lookup(dicts[DEFAULT_LOCALE], key);
	return value ?? [];
}

export const i18n = {
	get locale() {
		return current;
	},
	/** Locale Intl untuk tanggal/angka. */
	get intl() {
		return current === 'en' ? 'en-GB' : 'id-ID';
	},
	/** @param {Locale} next */
	set(next) {
		if (!LOCALES.includes(next)) return;
		current = next;
		if (!browser) return;
		document.documentElement.lang = next;
		try {
			localStorage.setItem(LANG_KEY, next);
		} catch {
			/* abaikan */
		}
	},
	toggle() {
		i18n.set(current === 'id' ? 'en' : 'id');
	},
	init() {
		if (!browser) return;
		let saved = null;
		try {
			saved = localStorage.getItem(LANG_KEY);
		} catch {
			/* abaikan */
		}
		if (saved === 'id' || saved === 'en') i18n.set(saved);
		delete document.documentElement.dataset.i18nPending;
	}
};
