import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [tailwindcss(), sveltekit()],
	build: {
		// Jangan inline aset (font/gambar) sebagai data: URI, karena CSP font-src 'self' memblokirnya.
		assetsInlineLimit: 0
	}
});
