<script>
	/**
	 * Tabel data dengan cari, urut, dan paginasi (sisi klien).
	 *
	 * <DataTable
	 *   rows={orders}
	 *   columns={[
	 *     { key: 'id', label: 'Kode', sortable: true },
	 *     { key: 'total', label: 'Total', sortable: true, align: 'right' },
	 *     { key: 'city', label: 'Kota', hideBelow: 'md' }
	 *   ]}
	 *   searchKeys={['id', 'customer']}
	 * >
	 *   {#snippet cell(row, col)} ...render khusus; return default dengan {row[col.key]} {/snippet}
	 *   {#snippet toolbar()} filter tambahan {/snippet}
	 *   {#snippet actions(row)} tombol per baris {/snippet}
	 * </DataTable>
	 *
	 * Tabel melebar di dalam wadahnya sendiri (overflow-x-auto), halaman tidak ikut melebar.
	 */
	import Search from '@lucide/svelte/icons/search';
	import ArrowUp from '@lucide/svelte/icons/arrow-up';
	import ArrowDown from '@lucide/svelte/icons/arrow-down';
	import ChevronsUpDown from '@lucide/svelte/icons/chevrons-up-down';
	import Inbox from '@lucide/svelte/icons/inbox';
	import Pagination from './Pagination.svelte';
	import { t } from '$lib/i18n/index.svelte.js';

	/** @typedef {{ key: string, label: string, sortable?: boolean, align?: 'left'|'right'|'center', hideBelow?: 'sm'|'md'|'lg', class?: string }} Column */

	/** @type {{ rows: any[], columns: Column[], searchKeys?: string[], pageSize?: number, searchPlaceholder?: string, emptyText?: string, rowKey?: string, cell?: import('svelte').Snippet<[any, Column]>, toolbar?: import('svelte').Snippet, actions?: import('svelte').Snippet<[any]>, class?: string }} */
	let {
		rows,
		columns,
		searchKeys = [],
		pageSize = 10,
		searchPlaceholder,
		emptyText,
		rowKey = 'id',
		cell,
		toolbar,
		actions,
		class: klass = ''
	} = $props();

	let query = $state('');
	let page = $state(1);
	let sortKey = $state(/** @type {string | null} */ (null));
	let sortDir = $state(/** @type {1 | -1} */ (1));

	const filtered = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q || searchKeys.length === 0) return rows;
		return rows.filter((r) => searchKeys.some((k) => String(r[k] ?? '').toLowerCase().includes(q)));
	});

	const sorted = $derived.by(() => {
		if (!sortKey) return filtered;
		const key = sortKey;
		return [...filtered].sort((a, b) => {
			const x = a[key];
			const y = b[key];
			if (typeof x === 'number' && typeof y === 'number') return (x - y) * sortDir;
			return String(x ?? '').localeCompare(String(y ?? ''), 'id') * sortDir;
		});
	});

	const visible = $derived(sorted.slice((page - 1) * pageSize, page * pageSize));

	/** @param {string} key */
	function sortBy(key) {
		if (sortKey === key) sortDir = sortDir === 1 ? -1 : 1;
		else {
			sortKey = key;
			sortDir = 1;
		}
	}

	const hide = { sm: 'hidden sm:table-cell', md: 'hidden md:table-cell', lg: 'hidden lg:table-cell' };
	const alignCls = { left: 'text-left', right: 'text-right', center: 'text-center' };
	/** @param {Column} col */
	const colCls = (col) => `${col.hideBelow ? hide[col.hideBelow] : ''} ${alignCls[col.align ?? 'left']} ${col.class ?? ''}`;
</script>

<div class="flex flex-col gap-4 {klass}">
	<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
		{#if searchKeys.length}
			<div class="relative w-full sm:max-w-xs">
				<Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
				<input
					type="search"
					bind:value={query}
					oninput={() => (page = 1)}
					placeholder={searchPlaceholder ?? t('table.search')}
					aria-label={searchPlaceholder ?? t('table.search')}
					class="h-10 w-full rounded-[10px] border-[1.5px] border-line bg-surface pr-3 pl-9 text-sm text-fg placeholder:text-muted/70 outline-none focus:border-primary focus:ring-4 focus:ring-primary/15"
				/>
			</div>
		{/if}
		{#if toolbar}<div class="flex flex-wrap items-center gap-2">{@render toolbar()}</div>{/if}
	</div>

	<div class="relative -mx-5 overflow-x-auto sm:mx-0 sm:rounded-[10px] sm:border-[1.5px] sm:border-line">
		<table class="w-full min-w-[36rem] border-collapse text-sm">
			<thead>
				<tr class="border-y border-line bg-surface-2 text-xs text-muted sm:border-t-0">
					{#each columns as col (col.key)}
						<th scope="col" class="px-4 py-3 font-semibold whitespace-nowrap first:pl-5 last:pr-5 {colCls(col)}"
							aria-sort={sortKey === col.key ? (sortDir === 1 ? 'ascending' : 'descending') : undefined}
						>
							{#if col.sortable}
								<button
									type="button"
									class="-my-2 inline-flex min-h-8 items-center gap-1 hover:text-fg"
									onclick={() => sortBy(col.key)}
								>
									{col.label}
									{#if sortKey === col.key}
										{#if sortDir === 1}<ArrowUp class="size-3.5" aria-hidden="true" />{:else}<ArrowDown class="size-3.5" aria-hidden="true" />{/if}
									{:else}
										<ChevronsUpDown class="size-3.5 opacity-50" aria-hidden="true" />
									{/if}
								</button>
							{:else}
								{col.label}
							{/if}
						</th>
					{/each}
					{#if actions}<th scope="col" class="px-4 py-3 pr-5 text-right"><span class="sr-only">{t('table.actions')}</span></th>{/if}
				</tr>
			</thead>
			<tbody>
				{#each visible as row (row[rowKey])}
					<tr class="border-b border-line last:border-b-0 hover:bg-surface-2/50">
						{#each columns as col (col.key)}
							<td class="px-4 py-2.5 align-middle whitespace-nowrap first:pl-5 last:pr-5 {colCls(col)}">
								{#if cell}{@render cell(row, col)}{:else}{row[col.key]}{/if}
							</td>
						{/each}
						{#if actions}<td class="px-4 py-2 pr-5 text-right whitespace-nowrap">{@render actions(row)}</td>{/if}
					</tr>
				{:else}
					<tr>
						<td colspan={columns.length + (actions ? 1 : 0)} class="px-5 py-12 text-center">
							<Inbox class="mx-auto mb-2 size-8 text-muted/60" aria-hidden="true" />
							<p class="text-sm text-muted">{emptyText ?? t('table.empty')}</p>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>

	<Pagination bind:page total={sorted.length} {pageSize} />
</div>
