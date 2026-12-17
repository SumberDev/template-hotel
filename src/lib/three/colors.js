/**
 * Ubah warna CSS apa pun (oklch, var token, hex) menjadi angka 0xRRGGBB untuk Three.js.
 * Caranya: gambar 1 piksel di canvas 2D lalu baca nilainya (canvas selalu sRGB).
 * @param {string} css mis. 'oklch(0.6 0.13 164)'
 * @returns {number}
 */
export function cssToHex(css) {
	const c = document.createElement('canvas');
	c.width = c.height = 1;
	const ctx = c.getContext('2d', { willReadFrequently: true });
	if (!ctx) return 0x888888;
	ctx.fillStyle = '#888888';
	ctx.fillStyle = css;
	ctx.fillRect(0, 0, 1, 1);
	const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
	return (r << 16) | (g << 8) | b;
}

/**
 * Baca warna token tema dari CSS (ikut mode terang/gelap).
 * @returns {{ primary: number, accent: number, fg: number, surface: number, page: number, muted: number }}
 */
export function readThemeColors() {
	const s = getComputedStyle(document.documentElement);
	/** @param {string} name @param {string} fb */
	const v = (name, fb) => cssToHex(s.getPropertyValue(name).trim() || fb);
	return {
		primary: v('--primary', '#059669'),
		accent: v('--accent', '#f59e0b'),
		fg: v('--fg', '#1c1917'),
		surface: v('--surface', '#ffffff'),
		page: v('--page', '#fafaf9'),
		muted: v('--muted', '#78716c')
	};
}
