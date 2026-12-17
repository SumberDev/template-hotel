<script>
	/**
	 * Batang vertikal (tunggal atau bertumpuk) dengan sumbu, legenda, dan tooltip.
	 * data: [{ label, parts: number[] }], series: [{ label, color }]
	 */
	/** @type {{ data: { label: string, parts: number[] }[], series: { label: string, color: string }[], format?: (v: number) => string, height?: number, ariaLabel: string, legend?: boolean, mini?: boolean, highlight?: number, w?: number, class?: string }} */
	let { data, series, format = (v) => String(v), height = 200, ariaLabel, legend = true, mini = false, highlight = -1, w: W = 380, class: klass = '' } = $props();

	const pad = $derived(mini ? { t: 4, r: 2, b: 16, l: 2 } : { t: 10, r: 6, b: 24, l: 68 });
	let hover = $state(/** @type {number | null} */ (null));
	const totals = $derived(data.map((d) => d.parts.reduce((a, b) => a + b, 0)));
	const max = $derived.by(() => {
		const m = Math.max(1, ...totals);
		const mag = 10 ** Math.floor(Math.log10(m));
		return Math.ceil((m * 1.08) / (mag / 2)) * (mag / 2);
	});
	const innerW = $derived(W - pad.l - pad.r);
	const innerH = $derived(height - pad.t - pad.b);
	const slot = $derived(innerW / data.length);
	const bw = $derived(Math.min(34, slot * 0.62));
	const ticks = $derived(mini ? [] : [0, 0.5, 1].map((f) => f * max));
	/** @param {number} v */
	const y = (v) => pad.t + innerH - (v / max) * innerH;
</script>

<div class="relative {klass}">
	<svg viewBox="0 0 {W} {height}" class="h-auto w-full select-none" role="img" aria-label={ariaLabel} onpointerleave={() => (hover = null)}>
		{#each ticks as tk (tk)}
			<line x1={pad.l} x2={W - pad.r} y1={y(tk)} y2={y(tk)} stroke="var(--line)" stroke-dasharray={tk === 0 ? '' : '3 4'} />
			<text x={pad.l - 6} y={y(tk)} dy="0.32em" text-anchor="end" class="fill-muted text-[11px]">{format(tk)}</text>
		{/each}
		{#each data as d, i (i)}
			{@const x0 = pad.l + i * slot + (slot - bw) / 2}
			{@const total = totals[i]}
			<rect role="presentation" x={pad.l + i * slot} y={pad.t} width={slot} height={innerH} fill="transparent" onpointerenter={() => (hover = i)} onpointermove={() => (hover = i)} />
			{#if hover === i}<rect x={pad.l + i * slot + 1} y={pad.t} width={slot - 2} height={innerH} fill="var(--surface-2)" rx="4" />{/if}
			{#each d.parts as part, s (s)}
				{@const below = d.parts.slice(0, s).reduce((a, b) => a + b, 0)}
				<rect
					x={x0}
					y={y(below + part)}
					width={bw}
					height={Math.max(0, y(below) - y(below + part) - (d.parts.length > 1 ? 1 : 0))}
					rx={d.parts.length === 1 ? 4 : 2}
					fill={series[s].color}
					fill-opacity={highlight >= 0 && highlight !== i ? 0.45 : 1}
					pointer-events="none"
				/>
			{/each}
			{#if !mini || data.length <= 12}
				<text x={pad.l + i * slot + slot / 2} y={height - 4} text-anchor="middle" class="fill-muted text-[11px]">{d.label}</text>
			{/if}
			<title>{d.label}: {format(total)}</title>
		{/each}
	</svg>
	{#if hover != null}
		<div
			class="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-[8px] border-[1.5px] border-line bg-surface px-2.5 py-1.5 text-xs shadow-md"
			style="left: clamp(12%, {((pad.l + hover * slot + slot / 2) / W) * 100}%, 88%)"
		>
			<p class="font-medium text-fg">{data[hover].label}</p>
			{#each data[hover].parts as part, s (s)}
				<p class="flex items-center gap-1.5 whitespace-nowrap text-muted tabular-nums">
					<span class="size-2 rounded-sm" style="background:{series[s].color}"></span>{series[s].label}: {format(part)}
				</p>
			{/each}
		</div>
	{/if}
	{#if legend && series.length > 1}
		<ul class="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
			{#each series as s (s.label)}
				<li class="flex items-center gap-1.5"><span class="size-2.5 rounded-sm" style="background:{s.color}"></span>{s.label}</li>
			{/each}
		</ul>
	{/if}
</div>
