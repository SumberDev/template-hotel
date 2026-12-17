<script>
	/**
	 * Modal berbasis <dialog> (fokus terkunci, Esc menutup, lapisan atas).
	 * <Modal bind:open title="Tambah">
	 *   isi form
	 *   {#snippet footer()}<Button ...>{t('action.save')}</Button>{/snippet}
	 * </Modal>
	 */
	import X from '@lucide/svelte/icons/x';
	import { t } from '$lib/i18n/index.svelte.js';

	/** @type {{ open?: boolean, title: string, description?: string, size?: 'sm'|'md'|'lg', onclose?: () => void, children?: import('svelte').Snippet, footer?: import('svelte').Snippet }} */
	let { open = $bindable(false), title, description, size = 'md', onclose, children, footer } = $props();

	/** @type {HTMLDialogElement | undefined} */
	let dialog = $state();
	const titleId = $props.id();

	$effect(() => {
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		else if (!open && dialog.open) dialog.close();
	});

	const widths = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' };
</script>

<dialog
	bind:this={dialog}
	aria-labelledby={titleId}
	class="m-auto w-[calc(100%-2rem)] {widths[size]} rounded-[14px] border-[1.5px] border-line bg-surface p-0 text-fg shadow-2xl backdrop:bg-black/55"
	onclose={() => {
		open = false;
		onclose?.();
	}}
	onclick={(e) => {
		if (e.target === dialog) open = false;
	}}
>
	{#if open}
		<div class="flex max-h-[85dvh] flex-col">
			<header class="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
				<div class="min-w-0">
					<h2 id={titleId} class="text-base font-semibold">{title}</h2>
					{#if description}<p class="mt-0.5 text-sm text-muted">{description}</p>{/if}
				</div>
				<button
					type="button"
					class="-mr-1 grid size-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg"
					aria-label={t('action.close')}
					onclick={() => (open = false)}
				>
					<X class="size-4" aria-hidden="true" />
				</button>
			</header>
			<div class="overflow-y-auto px-5 py-4">
				{@render children?.()}
			</div>
			{#if footer}
				<footer class="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-3">
					{@render footer()}
				</footer>
			{/if}
		</div>
	{/if}
</dialog>
