<script>
	/** <Badge tone="success" dot>{t('status.confirmed')}</Badge> */
	/** @type {{ tone?: 'neutral'|'primary'|'accent'|'success'|'warning'|'danger'|'info', dot?: boolean, class?: string, children?: import('svelte').Snippet }} */
	let { tone = 'neutral', dot = false, class: klass = '', children } = $props();

	const tones = {
		neutral: 'bg-surface-2 text-muted',
		primary: 'bg-primary-soft text-primary-soft-fg',
		accent: 'bg-[var(--warn-bg)] text-[var(--warn)]',
		success: 'bg-[var(--ok-bg)] text-[var(--ok)]',
		warning: 'bg-[var(--warn-bg)] text-[var(--warn)]',
		danger: 'bg-[var(--bad-bg)] text-[var(--bad)]',
		info: 'bg-[var(--info-bg)] text-[var(--info)]'
	};
</script>

<span
	class="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-[family-name:var(--font-display)] text-xs font-medium whitespace-nowrap {tones[
		tone
	]} {klass}"
>
	{#if dot}<span class="size-1.5 rounded-full bg-current" aria-hidden="true"></span>{/if}
	{@render children?.()}
</span>
