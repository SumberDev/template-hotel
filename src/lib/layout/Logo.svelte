<script>
	/** Logo Hotel Kemuning: gantungan pintu bernomor + nama. */
	import { t } from '$lib/i18n/index.svelte.js';
	import { link } from '$lib/utils/paths.js';

	/** @type {{ href?: string, compact?: boolean, onboard?: boolean, class?: string }} */
	let { href = link('/'), compact = false, onboard = false, class: klass = '' } = $props();
</script>

<a {href} class="flex min-w-0 items-center gap-2.5 text-current {klass}" aria-label={t('brand.name')}>
	<span class="grid size-10 shrink-0 place-items-center rounded-[10px] {onboard ? 'bg-accent text-accent-fg' : 'bg-primary text-primary-fg'}">
		<svg viewBox="0 0 32 32" class="size-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
			<rect x="7" y="3" width="18" height="26" rx="4" />
			<circle cx="16" cy="10" r="3" />
			<path d="M16 13v0M11.5 20h9M11.5 24h6" />
		</svg>
	</span>
	<span class="min-w-0 leading-none {compact ? 'sr-only' : ''}">
		<span class="block text-[10px] font-semibold tracking-[0.22em] uppercase opacity-75 font-[family-name:var(--font-display)]">{t('brand.kind')}</span>
		<span class="mt-0.5 block truncate text-lg font-semibold tracking-tight font-[family-name:var(--font-display)]">{t('brand.short')}</span>
	</span>
</a>
