<script>
	/** <Pagination bind:page total={rows.length} pageSize={10} /> */
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { t } from '$lib/i18n/index.svelte.js';

	/** @type {{ page?: number, total: number, pageSize?: number, class?: string }} */
	let { page = $bindable(1), total, pageSize = 10, class: klass = '' } = $props();

	const pages = $derived(Math.max(1, Math.ceil(total / pageSize)));
	const from = $derived(total === 0 ? 0 : (page - 1) * pageSize + 1);
	const to = $derived(Math.min(total, page * pageSize));

	/** Nomor halaman ringkas: 1 … 4 5 6 … 12 */
	const items = $derived.by(() => {
		/** @type {(number | '…')[]} */
		const out = [];
		for (let p = 1; p <= pages; p++) {
			if (p === 1 || p === pages || Math.abs(p - page) <= 1) out.push(p);
			else if (out[out.length - 1] !== '…') out.push('…');
		}
		return out;
	});

	$effect(() => {
		if (page > pages) page = pages;
	});
</script>

<nav class="flex flex-wrap items-center justify-between gap-3 {klass}" aria-label={t('table.pagination')}>
	<p class="text-sm text-muted">{t('table.showing', { from, to, total })}</p>
	<div class="flex items-center gap-1">
		<button
			type="button"
			class="grid size-8 place-items-center rounded-[8px] border-[1.5px] border-line text-fg hover:bg-surface-2 disabled:opacity-40"
			disabled={page <= 1}
			aria-label={t('table.prev')}
			onclick={() => (page = Math.max(1, page - 1))}
		>
			<ChevronLeft class="size-4" aria-hidden="true" />
		</button>
		{#each items as item, i (i)}
			{#if item === '…'}
				<span class="hidden px-1 text-sm text-muted sm:inline">...</span>
			{:else}
				<button
					type="button"
					class="hidden h-8 min-w-8 rounded-[8px] px-2 text-sm font-medium tabular-nums sm:inline-block {item === page
						? 'bg-primary text-primary-fg'
						: 'text-fg hover:bg-surface-2'}"
					aria-current={item === page ? 'page' : undefined}
					onclick={() => (page = /** @type {number} */ (item))}>{item}</button
				>
			{/if}
		{/each}
		<span class="px-2 text-sm text-muted tabular-nums sm:hidden">{page} / {pages}</span>
		<button
			type="button"
			class="grid size-8 place-items-center rounded-[8px] border-[1.5px] border-line text-fg hover:bg-surface-2 disabled:opacity-40"
			disabled={page >= pages}
			aria-label={t('table.next')}
			onclick={() => (page = Math.min(pages, page + 1))}
		>
			<ChevronRight class="size-4" aria-hidden="true" />
		</button>
	</div>
</nav>
