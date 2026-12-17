<script>
	/** Saklar on/off. <Switch bind:checked label="Notifikasi" description="Keterangan" /> */
	/** @type {{ checked?: boolean, label: string, description?: string, id?: string, class?: string, [key: string]: any }} */
	let { checked = $bindable(false), label, description, id: idProp, class: klass = '', ...rest } = $props();
	const uid = $props.id();
	const id = $derived(idProp ?? uid);
</script>

<div class="flex items-start justify-between gap-4 {klass}">
	<div class="min-w-0">
		<label for={id} class="text-sm font-medium text-fg">{label}</label>
		{#if description}<p class="text-xs text-muted">{description}</p>{/if}
	</div>
	<button
		{id}
		type="button"
		role="switch"
		aria-checked={checked}
		onclick={() => (checked = !checked)}
		class="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition after:absolute after:-inset-2 after:content-[''] {checked
			? 'bg-primary'
			: 'bg-line'}"
		{...rest}
	>
		<span
			class="inline-block size-5 rounded-full bg-white shadow transition {checked ? 'translate-x-5.5' : 'translate-x-0.5'}"
		></span>
	</button>
</div>
