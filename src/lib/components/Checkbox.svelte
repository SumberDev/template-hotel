<script>
	/** <Checkbox bind:checked label="Ingat saya" /> : label boleh diganti snippet children. */
	/** @type {{ checked?: boolean, label?: string, id?: string, class?: string, children?: import('svelte').Snippet, [key: string]: any }} */
	let { checked = $bindable(false), label, id: idProp, class: klass = '', children, ...rest } = $props();
	const uid = $props.id();
	const id = $derived(idProp ?? uid);
</script>

<label for={id} class="inline-flex cursor-pointer items-start gap-2.5 text-sm text-fg {klass}">
	<input
		{id}
		type="checkbox"
		bind:checked
		class="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-line accent-[var(--primary)]"
		{...rest}
	/>
	<span>{#if children}{@render children()}{:else}{label}{/if}</span>
</label>
