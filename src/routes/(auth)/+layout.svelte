<script>
	/** Auth "Pratinjau Hidup": pratinjau dashboard di kiri (desktop), formulir ringkas di kanan. */
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import Logo from '$lib/layout/Logo.svelte';
	import ThemeToggle from '$lib/layout/ThemeToggle.svelte';
	import LangToggle from '$lib/layout/LangToggle.svelte';
	import AuthPreview from '$lib/layout/AuthPreview.svelte';
	import { t } from '$lib/i18n/index.svelte.js';
	import { link } from '$lib/utils/paths.js';

	let { children } = $props();
</script>

<div class="paper grid min-h-dvh grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] xl:grid-cols-[minmax(0,1fr)_minmax(0,32rem)]">
	<aside class="hidden border-r-2 border-dashed border-line p-8 lg:flex lg:flex-col xl:p-12">
		<p class="plate self-start">{t('auth.preview.plate')}</p>
		<h2 class="mt-4 max-w-md text-2xl leading-snug font-semibold text-fg">{t('auth.preview.title')}</h2>
		<div class="mt-6 min-h-0 max-w-xl flex-1"><AuthPreview /></div>
	</aside>

	<div class="flex flex-col bg-page px-4 py-5 sm:px-8">
		<div class="flex items-center justify-between gap-3">
			<Logo />
			<div class="flex items-center gap-0.5">
				<LangToggle />
				<ThemeToggle />
			</div>
		</div>
		<main id="main" class="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-8">
			{@render children()}
			<a href={link('/')} class="mt-8 inline-flex min-h-10 items-center gap-1.5 self-center text-sm text-muted underline-offset-4 hover:text-fg hover:underline">
				<ArrowLeft class="size-4" aria-hidden="true" />{t('auth.backToSite')}
			</a>
		</main>
		<div class="mx-auto h-64 w-full max-w-sm overflow-hidden lg:hidden"><AuthPreview /></div>
		<p class="mt-4 text-center text-xs text-muted">{t('auth.demoNote')}</p>
	</div>
</div>
