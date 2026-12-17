import { resolve, asset as kitAsset } from '$app/paths';

/** Base path aktif, mis. "/apotek" (kosong saat dev). */
export const basePath = resolve('/').replace(/\/$/, '');

/**
 * Bangun URL internal yang benar untuk BASE_PATH apa pun (demo dilayani di /<slug>/).
 * SELALU pakai ini untuk href internal: <a href={link('/dashboard')}>.
 * Hasil selalu diakhiri "/" (trailingSlash = 'always').
 * @param {string} path mis. '/', '/login', '/dashboard/orders', '/dashboard/orders?status=paid'
 */
export function link(path = '/') {
	const [pathname, query = ''] = path.split(/(?=[?#])/);
	let p = pathname.startsWith('/') ? pathname : `/${pathname}`;
	if (!p.endsWith('/')) p += '/';
	return `${basePath}${p}${query}`;
}

/**
 * Pathname tanpa base dan tanpa garis miring akhir, mis. "/dashboard/orders". Root = "/".
 * @param {string} pathname
 */
export function stripBase(pathname) {
	let p = basePath && pathname.startsWith(basePath) ? pathname.slice(basePath.length) : pathname;
	if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
	return p || '/';
}

/** URL file di folder static/, mis. asset('/illustration.svg'). @param {string} file */
export function asset(file) {
	return kitAsset(/** @type {any} */ (file.startsWith('/') ? file : `/${file}`));
}
