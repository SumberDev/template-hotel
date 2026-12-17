/*
 * Anti-flash: dijalankan sinkron di <head> SEBELUM halaman tampil.
 * File eksternal (bukan inline) supaya lolos CSP script-src 'self'.
 * Kunci localStorage harus sama dengan src/lib/stores/*.svelte.js.
 */
(function () {
	var root = document.documentElement;
	function read(key) {
		try {
			return localStorage.getItem(key);
		} catch (e) {
			return null;
		}
	}
	var theme = read('sd-theme');
	if (theme !== 'light' && theme !== 'dark') theme = 'system';
	var dark =
		theme === 'dark' ||
		(theme === 'system' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
	root.classList.toggle('dark', dark);
	root.style.colorScheme = dark ? 'dark' : 'light';
	root.dataset.theme = theme;

	var lang = read('sd-lang');
	if (lang === 'id' || lang === 'en') root.lang = lang;
	// HTML prerender berbahasa Indonesia. Kalau pengguna memilih bahasa lain,
	// sembunyikan konten sebentar sampai i18n aktif (lihat app.css: data-i18n-pending).
	if (lang === 'en') root.dataset.i18nPending = '1';

	if (read('sd-sidebar') === 'collapsed') root.dataset.sidebar = 'collapsed';
})();
