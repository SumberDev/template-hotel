<script>
	/** Cincin progres. value 0..1, target opsional (penanda). */
	/** @type {{ value: number, target?: number, label?: string, sub?: string, size?: number, color?: string, ariaLabel: string, class?: string }} */
	let { value, target, label, sub, size = 96, color = 'var(--primary)', ariaLabel, class: klass = '' } = $props();
	const r = 40;
	const C = 2 * Math.PI * r;
	/** @param {number} v */
	const pos = (v) => {
		const a = v * 2 * Math.PI - Math.PI / 2;
		return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r];
	};
</script>

<div class="relative inline-grid place-items-center {klass}" style="width:{size}px;height:{size}px">
	<svg viewBox="0 0 100 100" class="size-full -rotate-0" role="img" aria-label={ariaLabel}>
		<circle cx="50" cy="50" r={r} fill="none" stroke="var(--surface-2)" stroke-width="11" />
		<circle cx="50" cy="50" r={r} fill="none" stroke={color} stroke-width="11" stroke-linecap="round" stroke-dasharray="{Math.min(1, value) * C} {C}" transform="rotate(-90 50 50)" />
		{#if target != null}
			{@const a = pos(target)}
			<circle cx={a[0]} cy={a[1]} r="3.6" fill="var(--accent)" stroke="var(--surface)" stroke-width="1.5" />
		{/if}
	</svg>
	<div class="absolute inset-0 grid place-content-center text-center leading-tight">
		<span class="text-base font-semibold text-fg tabular-nums">{label}</span>
		{#if sub}<span class="text-[10px] text-muted">{sub}</span>{/if}
	</div>
</div>
