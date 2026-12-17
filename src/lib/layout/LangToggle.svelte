<script>
	/** Tombol ID/EN. data-testid="lang-toggle" WAJIB dipertahankan (dipakai QA). */
	import Languages from '@lucide/svelte/icons/languages';
	import { i18n, t } from '$lib/i18n/index.svelte.js';

	/** @type {{ class?: string }} */
	let { class: klass = '' } = $props();
</script>

<button
	type="button"
	data-testid="lang-toggle"
	class="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-[10px] px-2.5 text-sm font-medium text-muted transition font-[family-name:var(--font-display)] hover:bg-surface-2 hover:text-fg {klass}"
	aria-label={t('lang.switch')}
	title={t('lang.switch')}
	onclick={() => i18n.toggle()}
>
	<Languages class="size-[18px]" aria-hidden="true" />
	<span>{t('lang.short')}</span>
</button>
