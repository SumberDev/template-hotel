<script>
	/** Sparkline mini. Warna dari token. */
	/** @type {{ data: number[], class?: string, color?: string }} */
	let { data, class: klass = '', color = 'var(--primary)' } = $props();
	const W = 100;
	const H = 32;
	const pts = $derived.by(() => {
		const min = Math.min(...data);
		const max = Math.max(...data);
		const span = max - min || 1;
		return data.map((v, i) => [(i / Math.max(1, data.length - 1)) * W, H - 3 - ((v - min) / span) * (H - 8)]);
	});
	const line = $derived(pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '));
</script>

<svg viewBox="0 0 {W} {H}" preserveAspectRatio="none" class={klass} aria-hidden="true">
	<path d="{line} L{W},{H} L0,{H} Z" fill={color} fill-opacity="0.14" />
	<path d={line} fill="none" stroke={color} stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round" />
	<circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="2.6" fill={color} />
</svg>
