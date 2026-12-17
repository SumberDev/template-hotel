<script>
	/** Bar horizontal peringkat. data: [{ label, value, sub? }] */
	/** @type {{ data: { label: string, value: number, sub?: string }[], format?: (v: number) => string, color?: string, class?: string }} */
	let { data, format = (v) => String(v), color = 'var(--primary)', class: klass = '' } = $props();
	const max = $derived(Math.max(1, ...data.map((d) => d.value)));
</script>

<ul class="grid grid-cols-1 gap-3 {klass}">
	{#each data as d (d.label)}
		<li class="min-w-0" title="{d.label}: {format(d.value)}">
			<div class="flex items-baseline justify-between gap-3 text-xs">
				<span class="min-w-0 truncate font-medium text-fg">{d.label}</span>
				<span class="shrink-0 text-muted tabular-nums">{format(d.value)}</span>
			</div>
			<div class="mt-1 h-2.5 overflow-hidden rounded-full bg-surface-2">
				<div class="h-full rounded-full" style="width:{(d.value / max) * 100}%;background:{color}"></div>
			</div>
		</li>
	{/each}
</ul>
