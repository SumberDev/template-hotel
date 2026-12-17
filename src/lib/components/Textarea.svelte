<script>
	/** <Textarea label="Catatan" bind:value rows={4} /> */
	/** @type {{ label?: string, value?: string, id?: string, hint?: string, error?: string, rows?: number, class?: string, [key: string]: any }} */
	let { label, value = $bindable(''), id: idProp, hint, error, rows = 4, class: klass = '', ...rest } = $props();
	const uid = $props.id();
	const id = $derived(idProp ?? uid);
</script>

<div class="flex flex-col gap-1.5 {klass}">
	{#if label}<label for={id} class="font-[family-name:var(--font-display)] text-[13px] font-medium text-fg">{label}</label>{/if}
	<textarea
		{id}
		{rows}
		bind:value
		aria-invalid={error ? 'true' : undefined}
		class="w-full min-w-0 resize-y rounded-[10px] border-[1.5px] bg-surface px-3 py-2 text-sm text-fg placeholder:text-muted/70 transition outline-none focus:border-primary focus:ring-4 focus:ring-primary/15 {error
			? 'border-[var(--bad)]'
			: 'border-line'}"
		{...rest}
	></textarea>
	{#if error}<p class="text-xs text-[var(--bad)]">{error}</p>{:else if hint}<p class="text-xs text-muted">{hint}</p>{/if}
</div>
