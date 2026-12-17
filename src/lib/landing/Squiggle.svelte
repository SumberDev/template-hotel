<script>
	/** Kata dengan garis bawah coretan kapur (SVG di bawah baris, tidak menutupi huruf). */
	/** @type {{ children?: import('svelte').Snippet, class?: string }} */
	let { children, class: klass = '' } = $props();
</script>

<span class="relative inline-block whitespace-nowrap {klass}">
	{@render children?.()}
	<svg class="pointer-events-none absolute -bottom-[0.28em] left-0 h-[0.34em] w-full text-accent" viewBox="0 0 200 14" preserveAspectRatio="none" fill="none" aria-hidden="true">
		<path d="M3 9c14-6 24 3 40-1s26-5 42-1 28 5 44 0 30-4 44 0 20 2 24-1" stroke="currentColor" stroke-width="5" stroke-linecap="round" vector-effect="non-scaling-stroke" />
	</svg>
</span>
