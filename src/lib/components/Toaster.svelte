<script>
	/** Wadah notifikasi. Sudah dipasang sekali di src/routes/+layout.svelte. Pakai `toast` dari $lib/stores/toast.svelte.js. */
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import CircleAlert from '@lucide/svelte/icons/circle-alert';
	import Info from '@lucide/svelte/icons/info';
	import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
	import X from '@lucide/svelte/icons/x';
	import { fly } from 'svelte/transition';
	import { toast } from '$lib/stores/toast.svelte.js';
	import { t } from '$lib/i18n/index.svelte.js';

	const icons = { success: CircleCheck, error: CircleAlert, info: Info, warning: TriangleAlert };
	const colors = {
		success: 'text-[var(--ok)]',
		error: 'text-[var(--bad)]',
		info: 'text-muted',
		warning: 'text-[var(--warn)]'
	};
</script>

<div
	class="pointer-events-none fixed inset-x-0 bottom-0 z-[100] flex flex-col items-center gap-2 p-4 sm:items-end"
	role="region"
	aria-label={t('a11y.notifications')}
>
	{#each toast.items as item (item.id)}
		{@const Icon = icons[item.tone]}
		<div
			transition:fly={{ y: 16, duration: 200 }}
			class="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-[10px] border-[1.5px] border-line bg-surface p-3.5 font-[family-name:var(--font-display)] text-sm text-fg shadow-lg"
			role={item.tone === 'error' ? 'alert' : 'status'}
		>
			<Icon class="mt-0.5 size-[18px] shrink-0 {colors[item.tone]}" aria-hidden="true" />
			<p class="min-w-0 flex-1">{item.message}</p>
			<button
				type="button"
				class="-m-1 grid size-7 shrink-0 place-items-center rounded-md text-muted hover:bg-surface-2 hover:text-fg"
				aria-label={t('action.close')}
				onclick={() => toast.dismiss(item.id)}
			>
				<X class="size-3.5" aria-hidden="true" />
			</button>
		</div>
	{/each}
</div>
