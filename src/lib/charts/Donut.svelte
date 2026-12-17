<script>
	/** Donat dengan legenda dan tooltip. data: [{ label, value, color }] */
	/** @type {{ data: { label: string, value: number, color: string }[], centerValue?: string, centerLabel?: string, format?: (v: number) => string, ariaLabel: string, size?: number, class?: string }} */
	let { data, centerValue, centerLabel, format = (v) => String(v), ariaLabel, size = 132, class: klass = '' } = $props();
	const r = 38;
	const C = 2 * Math.PI * r;
	let hover = $state(/** @type {number | null} */ (null));
	const total = $derived(data.reduce((s, d) => s + d.value, 0) || 1);
	const arcs = $derived.by(() => {
		let acc = 0;
		return data.map((d) => {
			const len = (d.value / total) * C;
			const a = { len, off: -acc };
			acc += len;
			return a;
		});
	});
</script>

<div class="flex flex-wrap items-center gap-x-5 gap-y-3 {klass}">
	<div class="relative shrink-0" style="width:{size}px;height:{size}px">
		<svg viewBox="0 0 100 100" class="size-full -rotate-90" role="img" aria-label={ariaLabel} onpointerleave={() => (hover = null)}>
			{#each data as d, i (d.label)}
				<circle
					role="presentation"
					cx="50"
					cy="50"
					{r}
					fill="none"
					stroke={d.color}
					stroke-width={hover === i ? 17 : 14}
					stroke-dasharray="{Math.max(0, arcs[i].len - 1.6)} {C}"
					stroke-dashoffset={arcs[i].off}
					onpointerenter={() => (hover = i)}
				/>
			{/each}
		</svg>
		<div class="pointer-events-none absolute inset-0 grid place-content-center text-center leading-tight">
			<span class="text-lg font-semibold text-fg tabular-nums">{hover != null ? format(data[hover].value) : centerValue}</span>
			<span class="max-w-[5rem] truncate text-[10px] text-muted">{hover != null ? data[hover].label : centerLabel}</span>
		</div>
	</div>
	<ul class="grid min-w-0 flex-1 grid-cols-1 gap-1.5 text-xs">
		{#each data as d, i (d.label)}
			<li class="flex min-w-0 items-center gap-2 {hover === i ? 'text-fg' : 'text-muted'}">
				<span class="size-2.5 shrink-0 rounded-sm" style="background:{d.color}"></span>
				<span class="min-w-0 flex-1 truncate">{d.label}</span>
				<span class="font-medium text-fg tabular-nums">{format(d.value)}</span>
			</li>
		{/each}
	</ul>
</div>
