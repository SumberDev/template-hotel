import adapter from '@sveltejs/adapter-static';

// BASE_PATH diisi saat build demo, mis. BASE_PATH=/apotek. Kosong untuk dev lokal.
const base = process.env.BASE_PATH ?? '';
if (base && !/^\/[a-z]+(-[a-z]+)*$/.test(base)) {
	throw new Error(`BASE_PATH tidak valid: "${base}" (contoh: /apotek)`);
}

/** @type {import('@sveltejs/kit').Config} */
const config = {
	kit: {
		adapter: adapter({ pages: 'build', assets: 'build', fallback: '200.html', strict: true }),
		paths: { base, relative: false },
		csp: {
			mode: 'hash',
			directives: {
				'default-src': ['self'],
				'script-src': ['self'],
				'style-src': ['self', 'unsafe-inline'],
				'img-src': ['self', 'data:', 'blob:'],
				'font-src': ['self'],
				'connect-src': ['self'],
				'object-src': ['none'],
				'base-uri': ['self'],
				'form-action': ['self']
			}
		}
	}
};

export default config;
