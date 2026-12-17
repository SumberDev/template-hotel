<script>
	import { page } from '$app/state';
	import Button from '$lib/components/Button.svelte';
	import { t } from '$lib/i18n/index.svelte.js';
	import { link } from '$lib/utils/paths.js';
</script>

<svelte:head><title>{t('error.title')} · {t('brand.name')}</title></svelte:head>

<main class="grid min-h-dvh place-items-center px-6 py-16 text-center">
	<div class="max-w-md">
		<p class="text-6xl font-extrabold tracking-tight text-primary tabular-nums">{page.status}</p>
		<h1 class="mt-4 text-2xl font-bold text-fg">{page.status === 404 ? t('error.notFound') : t('error.title')}</h1>
		<p class="mt-2 text-muted">{t('error.description')}</p>
		<div class="mt-8 flex flex-wrap justify-center gap-3">
			<Button href={link('/')}>{t('error.home')}</Button>
			<Button href={link('/dashboard')} variant="outline">{t('nav.dashboard')}</Button>
		</div>
	</div>
</main>
