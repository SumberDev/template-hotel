<script>
	/** Kerangka dashboard: panel mengambang + header menyatu + konten. */
	import { afterNavigate } from '$app/navigation';
	import Sidebar from './Sidebar.svelte';
	import DashHeader from './DashHeader.svelte';
	import { ui } from '$lib/stores/ui.svelte.js';
	import { t } from '$lib/i18n/index.svelte.js';

	/** @type {{ children?: import('svelte').Snippet }} */
	let { children } = $props();

	afterNavigate(() => ui.closeMobile());
</script>

<svelte:window
	onkeydown={(e) => {
		if (e.key === 'Escape' && ui.mobileOpen) ui.closeMobile();
	}}
/>

<a href="#main" class="sr-only z-[60] rounded-lg bg-primary text-primary-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-4 focus:py-2">{t('a11y.skipToContent')}</a>

<div class="dash-ui flex min-h-dvh bg-page paper">
	<Sidebar />
	<div class="flex min-w-0 flex-1 flex-col">
		<DashHeader />
		<main id="main" class="flex-1 px-3 pt-2 pb-10 sm:px-5 lg:px-6">
			<div class="mx-auto w-full max-w-[1280px]">
				{@render children?.()}
			</div>
		</main>
	</div>
</div>
