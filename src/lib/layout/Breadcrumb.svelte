<script>
	/** Breadcrumb otomatis dari URL + NAV_LABELS. Bisa juga diisi manual lewat prop `items`. */
	import { page } from '$app/state';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { t } from '$lib/i18n/index.svelte.js';
	import { link, stripBase } from '$lib/utils/paths.js';
	import { NAV_LABELS } from '$lib/config/nav.js';

	/** @type {{ items?: { href?: string, label: string }[], class?: string }} */
	let { items, class: klass = '' } = $props();

	const crumbs = $derived.by(() => {
		if (items) return items;
		const path = stripBase(page.url.pathname);
		const parts = path.split('/').filter(Boolean);
		/** @type {{ href?: string, label: string }[]} */
		const out = [];
		let acc = '';
		for (const part of parts) {
			acc += `/${part}`;
			const key = NAV_LABELS[acc];
			out.push({ href: link(acc), label: key ? t(key) : part });
		}
		return out;
	});
</script>

<nav aria-label={t('a11y.breadcrumb')} class="min-w-0 {klass}">
	<ol class="flex min-w-0 items-center gap-1 text-sm">
		{#each crumbs as c, i (i)}
			<li class="flex min-w-0 items-center gap-1 {i < crumbs.length - 1 ? 'hidden sm:flex' : ''}">
				{#if i > 0}<ChevronRight class="hidden size-3.5 shrink-0 text-muted sm:block" aria-hidden="true" />{/if}
				{#if i === crumbs.length - 1}
					<span class="truncate font-semibold text-fg" aria-current="page">{c.label}</span>
				{:else}
					<a href={c.href} class="truncate text-muted hover:text-fg">{c.label}</a>
				{/if}
			</li>
		{/each}
	</ol>
</nav>
