<script>
	/**
	 * Wrapper Three.js yang AMAN untuk performa. Jangan pernah import 'three' di luar file scene.
	 *
	 * <ThreeCanvas load={() => import('$lib/three/scenes/hero.js')} label="Deskripsi adegan">
	 *   {#snippet fallback()}<div class="...gradien statis...">{/snippet}
	 * </ThreeCanvas>
	 *
	 * Perilaku:
	 * - Scene di-import dinamis SETELAH halaman idle (chunk terpisah, tidak masuk JS awal).
	 * - DPR dibatasi 1.5. Loop berhenti saat di luar layar atau tab tersembunyi.
	 * - prefers-reduced-motion: render 1 frame statis, tanpa animasi.
	 * - WebGL software (tanpa GPU): 1 frame statis supaya CPU tidak terbebani.
	 * - Tanpa WebGL / gagal load: tampilkan snippet `fallback`.
	 * - Warna diambil dari token tema dan diperbarui saat tema berganti.
	 *
	 * Kontrak modul scene (export default):
	 *   (canvas, { context, width, height, dpr, colors, reducedMotion }) => {
	 *     render(timeSeconds), resize(width, height), setColors(colors), dispose(), pointer?(x, y)
	 *   }
	 */
	import { onMount } from 'svelte';
	import { theme } from '$lib/stores/theme.svelte.js';
	import { readThemeColors } from './colors.js';

	/** @type {{ load: () => Promise<{ default: Function }>, label: string, class?: string, maxDpr?: number, fallback?: import('svelte').Snippet }} */
	let { load, label, class: klass = '', maxDpr = 1.5, fallback } = $props();

	/** @type {'loading' | 'ready' | 'static' | 'fallback'} */
	let status = $state('loading');
	/** @type {HTMLCanvasElement | undefined} */
	let canvas = $state();
	/** @type {HTMLDivElement | undefined} */
	let box = $state();
	/** @type {any} */
	let instance = null;
	let requestFrame = () => {};

	/** WebGL ada tapi hanya lewat renderer software (SwiftShader/llvmpipe)? */
	function isSoftwareGL() {
		const probe = document.createElement('canvas');
		const gl = /** @type {WebGLRenderingContext | null} */ (
			probe.getContext('webgl', { failIfMajorPerformanceCaveat: true })
		);
		if (!gl) return true;
		gl.getExtension('WEBGL_lose_context')?.loseContext();
		return false;
	}

	onMount(() => {
		if (!canvas || !box) return;
		const cv = canvas;
		const host = box;
		let disposed = false;
		let raf = 0;
		let inView = false;
		let pageVisible = !document.hidden;
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		let animate = !reduced;
		const t0 = performance.now();

		const loop = () => {
			raf = 0;
			if (!instance || disposed) return;
			instance.render((performance.now() - t0) / 1000);
			if (animate && inView && pageVisible) raf = requestAnimationFrame(loop);
		};
		requestFrame = () => {
			if (!raf && instance) raf = requestAnimationFrame(loop);
		};

		const io = new IntersectionObserver(([entry]) => {
			inView = entry.isIntersecting;
			if (inView) requestFrame();
		});
		io.observe(host);

		const onVis = () => {
			pageVisible = !document.hidden;
			if (pageVisible) requestFrame();
		};
		document.addEventListener('visibilitychange', onVis);

		const ro = new ResizeObserver(() => {
			if (!instance) return;
			instance.resize(host.clientWidth, host.clientHeight);
			requestFrame();
		});
		ro.observe(host);

		/** @param {PointerEvent} e */
		const onPointer = (e) => {
			if (!instance?.pointer || !animate) return;
			const r = host.getBoundingClientRect();
			instance.pointer(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
		};
		window.addEventListener('pointermove', onPointer, { passive: true });

		const start = async () => {
			if (disposed) return;
			try {
				const software = isSoftwareGL();
				const context = cv.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'low-power' });
				if (!context) {
					status = 'fallback';
					return;
				}
				const mod = await load();
				if (disposed) return;
				const dpr = Math.min(window.devicePixelRatio || 1, software ? 1 : maxDpr);
				instance = mod.default(cv, {
					context,
					width: host.clientWidth,
					height: host.clientHeight,
					dpr,
					colors: readThemeColors(),
					reducedMotion: reduced
				});
				if (software) animate = false;
				status = animate ? 'ready' : 'static';
				requestFrame();
			} catch (err) {
				console.warn('[ThreeCanvas] 3D dimatikan:', err);
				status = 'fallback';
			}
		};

		const idle = /** @type {any} */ (window).requestIdleCallback;
		const idleId = idle ? idle(start, { timeout: 2500 }) : setTimeout(start, 1200);

		return () => {
			disposed = true;
			if (idle) /** @type {any} */ (window).cancelIdleCallback(idleId);
			else clearTimeout(idleId);
			cancelAnimationFrame(raf);
			io.disconnect();
			ro.disconnect();
			document.removeEventListener('visibilitychange', onVis);
			window.removeEventListener('pointermove', onPointer);
			instance?.dispose();
			instance = null;
		};
	});

	// Tema berganti -> perbarui warna scene.
	$effect(() => {
		void theme.dark;
		if (!instance) return;
		queueMicrotask(() => {
			instance?.setColors(readThemeColors());
			requestFrame();
		});
	});
</script>

<div bind:this={box} class="relative {klass}" data-three-state={status} role="img" aria-label={label}>
	{#if status === 'fallback' || status === 'loading'}
		<div class="absolute inset-0">{@render fallback?.()}</div>
	{/if}
	<canvas
		bind:this={canvas}
		class="absolute inset-0 size-full transition-opacity duration-700 {status === 'ready' || status === 'static'
			? 'opacity-100'
			: 'opacity-0'}"
		aria-hidden="true"
	></canvas>
</div>
