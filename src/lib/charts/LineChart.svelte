<script>
	/**
	 * Grafik garis/area SVG ringan (tanpa library). Responsif lewat viewBox.
	 * <LineChart data={[{ label: 'Jan', value: 120 }, ...]} format={formatRupiahShort} ariaLabel="..." />
	 * Warna dari token: --primary (garis) dan --accent (seri kedua, opsional `compare`).
	 */
	/** @type {{ data: { label: string, value: number }[], compare?: { label: string, value: number }[], format?: (v: number) => string, height?: number, max?: number, ariaLabel: string, class?: string }} */
	let { data, compare, format = (v) => String(v), height = 240, max: maxProp, ariaLabel, class: klass = '' } = $props();

	const W = 640;
	const pad = { t: 12, r: 10, b: 26, l: 40 };
	const uid = $props.id();

	let hover = $state(/** @type {number | null} */ (null));

	const max = $derived.by(() => {
		if (maxProp) return maxProp;
		const all = [...data, ...(compare ?? [])].map((d) => d.value);
		const m = Math.max(1, ...all);
		const mag = 10 ** Math.floor(Math.log10(m));
		return Math.ceil((m * 1.1) / mag) * mag;
	});
	const innerW = W - pad.l - pad.r;
	const innerH = $derived(height - pad.t - pad.b);
	/** @param {number} i @param {number} n */
	const x = (i, n) => pad.l + (n <= 1 ? innerW / 2 : (i / (n - 1)) * innerW);
	/** @param {number} v */
	const y = (v) => pad.t + innerH - (v / max) * innerH;

	/** @param {{ value: number }[]} series */
	function path(series) {
		return series.map((d, i) => `${i ? 'L' : 'M'}${x(i, series.length).toFixed(1)},${y(d.value).toFixed(1)}`).join(' ');
	}
	const line = $derived(path(data));
	const area = $derived(
		`${line} L${x(data.length - 1, data.length).toFixed(1)},${pad.t + innerH} L${x(0, data.length).toFixed(1)},${pad.t + innerH} Z`
	);
	const ticks = $derived([0, 0.25, 0.5, 0.75, 1].map((f) => f * max));

	/** @param {PointerEvent} e */
	function onMove(e) {
		const svg = /** @type {SVGSVGElement} */ (e.currentTarget);
		const rect = svg.getBoundingClientRect();
		const px = ((e.clientX - rect.left) / rect.width) * W;
		const i = Math.round(((px - pad.l) / innerW) * (data.length - 1));
		hover = Math.min(data.length - 1, Math.max(0, i));
	}
</script>

<div class="relative {klass}">
	<svg
		viewBox="0 0 {W} {height}"
		class="h-auto w-full overflow-visible select-none"
		role="img"
		aria-label={ariaLabel}
		onpointermove={onMove}
		onpointerleave={() => (hover = null)}
	>
		<defs>
			<linearGradient id="{uid}-fill" x1="0" x2="0" y1="0" y2="1">
				<stop offset="0%" stop-color="var(--primary)" stop-opacity="0.28" />
				<stop offset="100%" stop-color="var(--primary)" stop-opacity="0" />
			</linearGradient>
		</defs>
		{#each ticks as tick (tick)}
			<line x1={pad.l} x2={W - pad.r} y1={y(tick)} y2={y(tick)} stroke="var(--line)" stroke-dasharray={tick === 0 ? '' : '3 4'} />
			<text x={pad.l - 8} y={y(tick)} dy="0.32em" text-anchor="end" class="fill-muted text-[11px]">{format(tick)}</text>
		{/each}
		{#each data as d, i (i)}
			{#if data.length <= 12 || i % Math.ceil(data.length / 12) === 0}
				<text x={x(i, data.length)} y={height - 8} text-anchor="middle" class="fill-muted text-[11px]">{d.label}</text>
			{/if}
		{/each}
		<path d={area} fill="url(#{uid}-fill)" />
		{#if compare}
			<path d={path(compare)} fill="none" stroke="var(--accent)" stroke-width="2" stroke-dasharray="5 5" stroke-linecap="round" />
		{/if}
		<path d={line} fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
		{#if hover != null}
			<line x1={x(hover, data.length)} x2={x(hover, data.length)} y1={pad.t} y2={pad.t + innerH} stroke="var(--muted)" stroke-opacity="0.4" />
			<circle cx={x(hover, data.length)} cy={y(data[hover].value)} r="5" fill="var(--surface)" stroke="var(--primary)" stroke-width="2.5" />
		{/if}
	</svg>
	{#if hover != null}
		<div
			class="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs shadow-md"
			style="left: {(x(hover, data.length) / W) * 100}%"
		>
			<p class="text-muted">{data[hover].label}</p>
			<p class="font-semibold text-fg tabular-nums">{format(data[hover].value)}</p>
			{#if compare?.[hover]}<p class="text-muted tabular-nums">{format(compare[hover].value)}</p>{/if}
		</div>
	{/if}
</div>
