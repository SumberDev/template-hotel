<script>
	/**
	 * <Select label="Pilih" bind:value options={[{ value: 'paid', label: 'Lunas' }]} />
	 */
	import ChevronDown from '@lucide/svelte/icons/chevron-down';

	/** @type {{ label?: string, value?: any, options?: { value: any, label: string }[], id?: string, hint?: string, error?: string, class?: string, [key: string]: any }} */
	let {
		label,
		value = $bindable(''),
		options = [],
		id: idProp,
		hint,
		error,
		class: klass = '',
		...rest
	} = $props();
	const uid = $props.id();
	const id = $derived(idProp ?? uid);
</script>

<div class="flex flex-col gap-1.5 {klass}">
	{#if label}<label for={id} class="font-[family-name:var(--font-display)] text-[13px] font-medium text-fg">{label}</label>{/if}
	<div class="relative">
		<select
			{id}
			bind:value
			aria-invalid={error ? 'true' : undefined}
			class="h-10 w-full min-w-0 appearance-none rounded-[10px] border-[1.5px] bg-surface pr-9 pl-3 text-sm text-fg transition outline-none focus:border-primary focus:ring-4 focus:ring-primary/15 {error
				? 'border-[var(--bad)]'
				: 'border-line'}"
			{...rest}
		>
			{#each options as opt (opt.value)}
				<option value={opt.value}>{opt.label}</option>
			{/each}
		</select>
		<ChevronDown class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
	</div>
	{#if error}<p class="text-xs text-[var(--bad)]">{error}</p>{:else if hint}<p class="text-xs text-muted">{hint}</p>{/if}
</div>
