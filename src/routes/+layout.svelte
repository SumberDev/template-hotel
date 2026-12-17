<script>
	import '../app.css';
	import { onMount } from 'svelte';
	import { theme } from '$lib/stores/theme.svelte.js';
	import { ui } from '$lib/stores/ui.svelte.js';
	import { i18n, t } from '$lib/i18n/index.svelte.js';
	import Toaster from '$lib/components/Toaster.svelte';

	let { children } = $props();

	onMount(() => {
		theme.init();
		ui.init();
		i18n.init();
	});
</script>

<svelte:head>
	<meta name="description" content={t('meta.description')} />
	<meta name="theme-color" content="#047857" />
</svelte:head>

{@render children()}
<Toaster />
