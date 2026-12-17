<script>
	/** Kalender heatmap: baris = kategori, kolom = hari. cells[row][col] 0..1. */
	/** @type {{ rows: { label: string, values: number[] }[], cols: string[], ariaLabel: string, format?: (v: number) => string, class?: string }} */
	let { rows, cols, ariaLabel, format = (v) => `${Math.round(v * 100)}%`, class: klass = '' } = $props();
</script>

<div class="relative overflow-x-auto {klass}" role="img" aria-label={ariaLabel}>
	<div class="grid min-w-[26rem] gap-1" style="grid-template-columns: 4.6rem repeat({cols.length}, minmax(0,1fr))">
		<span></span>
		{#each cols as c (c)}<span class="text-center text-[10px] text-muted tabular-nums">{c}</span>{/each}
		{#each rows as row (row.label)}
			<span class="self-center truncate text-xs text-muted">{row.label}</span>
			{#each row.values as v, i (i)}
				<span
					class="grid h-7 place-items-center rounded-[5px] text-[10px] font-medium tabular-nums"
					style="background: color-mix(in oklab, var(--primary) {Math.round(6 + v * 38)}%, var(--surface-2)); color: var(--fg)"
					title="{row.label}, {cols[i]}: {format(v)}"
					>{Math.round(v * 100)}</span
				>
			{/each}
		{/each}
	</div>
</div>
