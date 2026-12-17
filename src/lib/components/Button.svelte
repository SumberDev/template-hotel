<script>
	/**
	 * Tombol serbaguna. Dengan `href` dirender sebagai <a>.
	 * <Button variant="primary" size="md" onclick={...}>{t('action.save')}</Button>
	 * <Button href={link('/login')} variant="secondary">...</Button>
	 */
	import LoaderCircle from '@lucide/svelte/icons/loader-circle';

	/** @type {{ variant?: 'primary'|'secondary'|'ghost'|'accent'|'danger'|'outline', size?: 'sm'|'md'|'lg'|'icon', href?: string, type?: 'button'|'submit'|'reset', loading?: boolean, disabled?: boolean, block?: boolean, class?: string, children?: import('svelte').Snippet, [key: string]: any }} */
	let {
		variant = 'primary',
		size = 'md',
		href,
		type = 'button',
		loading = false,
		disabled = false,
		block = false,
		class: klass = '',
		children,
		...rest
	} = $props();

	const variants = {
		primary: 'bg-primary text-primary-fg hover:brightness-110 active:brightness-95',
		accent: 'bg-accent text-accent-fg hover:brightness-105 active:brightness-95',
		secondary: 'bg-surface-2 text-fg hover:bg-line/70',
		outline: 'border-[1.5px] border-fg/30 bg-transparent text-fg hover:bg-surface-2',
		ghost: 'text-fg hover:bg-surface-2',
		danger: 'bg-[var(--bad)] text-[var(--page)] hover:brightness-110'
	};
	const sizes = {
		sm: 'h-9 gap-1.5 rounded-[10px] px-3 text-sm',
		md: 'h-10 gap-2 rounded-[10px] px-4 text-sm',
		lg: 'h-12 gap-2 rounded-[10px] px-6 text-base',
		icon: 'size-10 rounded-[10px]'
	};

	// Kelas `hidden` dari pemanggil (mis. "hidden sm:inline-flex") harus menang atas display bawaan.
	const display = $derived(/(^|\s)hidden(\s|$)/.test(klass) ? '' : 'inline-flex');
	const classes = $derived(
		[
			display,
			'shrink-0 items-center justify-center font-[family-name:var(--font-display)] font-medium whitespace-nowrap transition select-none',
			'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50',
			variants[variant],
			sizes[size],
			block ? 'w-full' : '',
			klass
		].join(' ')
	);
</script>

{#if href}
	<a {href} class={classes} aria-disabled={disabled || undefined} {...rest}>
		{@render children?.()}
	</a>
{:else}
	<button {type} class={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
		{#if loading}<LoaderCircle class="size-4 animate-spin" aria-hidden="true" />{/if}
		{@render children?.()}
	</button>
{/if}
