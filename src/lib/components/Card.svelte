<script>
	/**
	 * Kartu konten. title/description berupa teks yang sudah diterjemahkan.
	 * <Card title="Judul" description="Keterangan">{#snippet actions()}...{/snippet} isi </Card>
	 */
	/** @type {{ title?: string, description?: string, padded?: boolean, class?: string, actions?: import('svelte').Snippet, children?: import('svelte').Snippet, [key: string]: any }} */
	let { title, description, padded = true, class: klass = '', actions, children, ...rest } = $props();
</script>

<section
	class="min-w-0 rounded-[var(--radius-card)] border-[1.5px] border-dashed border-line bg-surface {klass}"
	{...rest}
>
	{#if title || actions}
		<header class="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 {padded ? '' : 'pb-4'}">
			<div class="min-w-0">
				{#if title}<h2 class="text-sm font-semibold text-fg">{title}</h2>{/if}
				{#if description}<p class="mt-0.5 text-xs text-muted">{description}</p>{/if}
			</div>
			{#if actions}<div class="flex shrink-0 items-center gap-2">{@render actions()}</div>{/if}
		</header>
	{/if}
	<div class={padded ? 'p-5' : ''}>
		{@render children?.()}
	</div>
</section>
