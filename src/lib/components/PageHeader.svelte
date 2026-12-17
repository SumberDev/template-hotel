<script>
	/** Judul halaman dashboard + aksi. Tanpa deskripsi panjang. */
	/** @type {{ title: string, plate?: string, actions?: import('svelte').Snippet }} */
	let { title, plate, actions } = $props();
</script>

<div class="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
	<div class="min-w-0">
		{#if plate}<span class="plate mb-1.5">{plate}</span>{/if}
		<h1 class="text-2xl font-semibold tracking-tight text-fg sm:text-[1.7rem]">{title}</h1>
	</div>
	{#if actions}<div class="flex flex-wrap items-center gap-2">{@render actions()}</div>{/if}
</div>
