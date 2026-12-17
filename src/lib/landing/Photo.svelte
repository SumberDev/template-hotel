<script>
	/** Foto stok dengan srcset, ukuran asli, lazy. Mode gelap meredupkan foto (kelas .photo). */
	import { base } from '$app/paths';
	import { t } from '$lib/i18n/index.svelte.js';

	const DIM = {
		'foto-01': [1280, 853],
		'foto-02': [1280, 896],
		'foto-03': [1280, 853],
		'foto-04': [1280, 853],
		'foto-07': [1280, 711],
		'foto-10': [1008, 1280]
	};
	/** @type {{ name: keyof typeof DIM, altKey: string, sizes?: string, eager?: boolean, class?: string, pos?: string }} */
	let { name, altKey, sizes = '(min-width: 1024px) 40vw, 90vw', eager = false, class: klass = '', pos = '50% 50%' } = $props();
	const [w, h] = $derived(DIM[name]);
</script>

<img
	src="{base}/photos/{name}.webp"
	srcset="{base}/photos/{name}-800.webp 800w, {base}/photos/{name}.webp {w}w"
	{sizes}
	width={w}
	height={h}
	alt={t(altKey)}
	loading={eager ? 'eager' : 'lazy'}
	decoding="async"
	class="photo size-full object-cover {klass}"
	style="object-position:{pos}"
/>
