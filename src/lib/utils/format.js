/**
 * Helper format Indonesia. Semua fungsi murni (aman untuk prerender).
 * Rupiah selalu memakai format id-ID (Rp 1.250.000) di kedua bahasa.
 */

const rupiahFmt = new Intl.NumberFormat('id-ID', {
	style: 'currency',
	currency: 'IDR',
	maximumFractionDigits: 0
});

/** @param {number} value @returns {string} mis. "Rp 1.250.000" */
export function formatRupiah(value) {
	return rupiahFmt.format(Math.round(Number(value) || 0)).replace(/ /g, ' ');
}

/**
 * Rupiah ringkas: Rp 1,2 jt / Rp 3,4 M (id) atau Rp 1.2M / Rp 3.4B (en).
 * @param {number} value @param {string} [locale]
 */
export function formatRupiahShort(value, locale = 'id-ID') {
	const n = Number(value) || 0;
	const abs = Math.abs(n);
	const id = locale.startsWith('id');
	const units = id
		? [
				[1e12, ' T'],
				[1e9, ' M'],
				[1e6, ' jt'],
				[1e3, ' rb']
			]
		: [
				[1e12, 'T'],
				[1e9, 'B'],
				[1e6, 'M'],
				[1e3, 'K']
			];
	for (const [size, suffix] of units) {
		if (abs >= /** @type {number} */ (size)) {
			const num = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(
				n / /** @type {number} */ (size)
			);
			return `Rp ${num}${suffix}`;
		}
	}
	return formatRupiah(n);
}

/** @param {number} value @param {string} [locale] */
export function formatNumber(value, locale = 'id-ID') {
	return new Intl.NumberFormat(locale).format(Number(value) || 0);
}

/** @param {number} value 0.125 -> "12,5%" @param {string} [locale] */
export function formatPercent(value, locale = 'id-ID') {
	return new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 }).format(
		Number(value) || 0
	);
}

/** @param {Date | string | number} d */
function toDate(d) {
	return d instanceof Date ? d : new Date(d);
}

/**
 * Tanggal Indonesia. style: 'short' (12/03/2026), 'medium' (12 Mar 2026), 'long' (12 Maret 2026), 'full' (Kamis, 12 Maret 2026).
 * Zona waktu dipaku Asia/Jakarta supaya hasil prerender = hasil browser.
 * @param {Date | string | number} d
 * @param {'short' | 'medium' | 'long' | 'full'} [style]
 * @param {string} [locale]
 */
export function formatDate(d, style = 'medium', locale = 'id-ID') {
	return new Intl.DateTimeFormat(locale, { dateStyle: style, timeZone: 'Asia/Jakarta' }).format(
		toDate(d)
	);
}

/** @param {Date | string | number} d @param {string} [locale] mis. "12 Mar 2026 14.30" */
export function formatDateTime(d, locale = 'id-ID') {
	return new Intl.DateTimeFormat(locale, {
		dateStyle: 'medium',
		timeStyle: 'short',
		timeZone: 'Asia/Jakarta'
	}).format(toDate(d));
}

/** Nama bulan pendek, mis. "Jan" / "Agu". @param {number} monthIndex 0-11 @param {string} [locale] */
export function monthShort(monthIndex, locale = 'id-ID') {
	return new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' }).format(
		new Date(Date.UTC(2026, monthIndex, 15))
	);
}

/**
 * Waktu relatif terhadap `now` (default tanggal referensi data dummy, supaya deterministik).
 * @param {Date | string | number} d @param {string} [locale] @param {Date} [now]
 */
export function formatRelative(d, locale = 'id-ID', now = new Date('2026-12-01T09:00:00+07:00')) {
	const diff = (toDate(d).getTime() - now.getTime()) / 1000;
	const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
	const abs = Math.abs(diff);
	if (abs < 60) return rtf.format(Math.round(diff), 'second');
	if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute');
	if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour');
	if (abs < 2592000) return rtf.format(Math.round(diff / 86400), 'day');
	if (abs < 31536000) return rtf.format(Math.round(diff / 2592000), 'month');
	return rtf.format(Math.round(diff / 31536000), 'year');
}

/** Inisial nama, mis. "Siti Rahayu" -> "SR". @param {string} name */
export function initials(name) {
	return String(name)
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((w) => w[0].toUpperCase())
		.join('');
}

/** Hari pendek dari tanggal ISO (yyyy-mm-dd), mis. "Rab". @param {string} iso @param {string} [locale] */
export function weekdayShort(iso, locale = 'id-ID') {
	return new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
}

/** Tanggal + bulan pendek dari ISO, mis. "16 Des". @param {string} iso @param {string} [locale] */
export function dayMonth(iso, locale = 'id-ID') {
	return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
}
