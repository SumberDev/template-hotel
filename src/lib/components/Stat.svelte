<script>
	/** KPI padat: label kecil + angka + delta + sparkline (opsional). */
	import TrendingUp from '@lucide/svelte/icons/trending-up';
	import TrendingDown from '@lucide/svelte/icons/trending-down';
	import Spark from '$lib/charts/Spark.svelte';
	import { formatPercent } from '$lib/utils/format.js';
	import { i18n } from '$lib/i18n/index.svelte.js';

	/** @type {{ label: string, value: string, delta?: number, hint?: string, spark?: number[], invert?: boolean, class?: string }} */
	let { label, value, delta, hint, spark, invert = false, class: klass = '' } = $props();
	const good = $derived(delta == null ? true : invert ? delta <= 0 : delta >= 0);
</script>

<div class="min-w-0 rounded-[var(--radius-card)] border-[1.5px] border-dashed border-line bg-surface p-4 {klass}">
	<p class="truncate text-xs font-medium text-muted">{label}</p>
	<div class="mt-1 flex items-end justify-between gap-2">
		<p class="min-w-0 truncate text-xl font-semibold tracking-tight text-fg tabular-nums">{value}</p>
		{#if spark}<Spark data={spark} class="h-8 w-16 shrink-0" />{/if}
	</div>
	{#if delta != null || hint}
		<p class="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted">
			{#if delta != null}
				<span class="inline-flex items-center gap-0.5 font-medium {good ? 'text-[var(--ok)]' : 'text-[var(--bad)]'}">
					{#if delta >= 0}<TrendingUp class="size-3.5" aria-hidden="true" />{:else}<TrendingDown class="size-3.5" aria-hidden="true" />{/if}
					{delta >= 0 ? '+' : ''}{formatPercent(delta, i18n.intl)}
				</span>
			{/if}
			{#if hint}<span>{hint}</span>{/if}
		</p>
	{/if}
</div>
