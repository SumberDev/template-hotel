<script>
	/** Tombol terang/gelap. data-testid="theme-toggle" WAJIB dipertahankan (dipakai QA). */
	import Sun from '@lucide/svelte/icons/sun';
	import Moon from '@lucide/svelte/icons/moon';
	import { theme } from '$lib/stores/theme.svelte.js';
	import { t } from '$lib/i18n/index.svelte.js';

	/** @type {{ class?: string }} */
	let { class: klass = '' } = $props();
</script>

<button
	type="button"
	data-testid="theme-toggle"
	class="grid size-10 shrink-0 place-items-center rounded-[10px] text-muted transition hover:bg-surface-2 hover:text-fg {klass}"
	aria-label={theme.dark ? t('theme.toLight') : t('theme.toDark')}
	title={theme.dark ? t('theme.toLight') : t('theme.toDark')}
	onclick={() => theme.toggle()}
>
	<Sun class="size-[18px] dark:hidden" aria-hidden="true" />
	<Moon class="hidden size-[18px] dark:block" aria-hidden="true" />
</button>
