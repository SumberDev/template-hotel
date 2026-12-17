<script>
	/**
	 * Panel mengambang. Desktop (>= 1024px): bisa diciutkan. Mobile: drawer.
	 * data-testid="sidebar" + data-state WAJIB dipertahankan (dipakai QA).
	 */
	import { page } from '$app/state';
	import X from '@lucide/svelte/icons/x';
	import House from '@lucide/svelte/icons/house';
	import LogOut from '@lucide/svelte/icons/log-out';
	import Logo from './Logo.svelte';
	import { NAV } from '$lib/config/nav.js';
	import { ui } from '$lib/stores/ui.svelte.js';
	import { t } from '$lib/i18n/index.svelte.js';
	import { link, stripBase } from '$lib/utils/paths.js';

	const current = $derived(stripBase(page.url.pathname));
	/** @param {string} href */
	const isActive = (href) => (href === '/dashboard' ? current === href : current === href || current.startsWith(`${href}/`));
	const base = 'group flex h-11 items-center gap-3 rounded-[10px] px-3 text-sm font-medium transition lg:sidebar-collapsed:justify-center lg:sidebar-collapsed:px-0';
</script>

{#if ui.mobileOpen && !ui.desktop}
	<button type="button" class="fixed inset-0 z-40 bg-black/55 lg:hidden" aria-label={t('a11y.closeMenu')} onclick={() => ui.closeMobile()}></button>
{/if}

<aside
	id="app-sidebar"
	data-testid="sidebar"
	data-state={ui.sidebarState}
	inert={!ui.desktop && !ui.mobileOpen}
	aria-label={t('a11y.sidebar')}
	class="fixed top-3 bottom-3 left-3 z-50 flex w-72 max-w-[85vw] flex-col rounded-2xl border-[1.5px] border-line bg-board p-3 text-board-fg transition-[translate,width] duration-200 ease-out
		{ui.mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-[110%]'}
		lg:sticky lg:top-3 lg:bottom-auto lg:z-30 lg:m-3 lg:mr-0 lg:h-[calc(100dvh-1.5rem)] lg:w-64 lg:shrink-0 lg:translate-x-0 lg:shadow-none lg:sidebar-collapsed:w-[4.5rem]"
>
	<div class="flex items-center justify-between gap-2 px-1 pt-1 pb-4 lg:sidebar-collapsed:justify-center lg:sidebar-collapsed:px-0">
		<Logo href={link('/dashboard')} onboard class="lg:sidebar-collapsed:[&>span:last-child]:sr-only" />
		<button type="button" class="grid size-10 place-items-center rounded-[10px] text-board-fg/80 hover:bg-white/10 lg:hidden" aria-label={t('a11y.closeMenu')} onclick={() => ui.closeMobile()}>
			<X class="size-5" aria-hidden="true" />
		</button>
	</div>
	<hr class="mb-3 border-0 border-t-2 border-dashed border-white/20" />

	<nav class="min-h-0 flex-1 overflow-y-auto" aria-label={t('a11y.mainNav')}>
		<ul class="grid grid-cols-1 gap-1">
			{#each NAV as item (item.href)}
				{@const active = isActive(item.href)}
				<li>
					<a
						href={link(item.href)}
						title={t(item.label)}
						aria-current={active ? 'page' : undefined}
						class="{base} {active ? 'bg-accent text-accent-fg' : 'text-board-fg/85 hover:bg-white/10 hover:text-board-fg'}"
					>
						<item.icon class="size-[19px] shrink-0" aria-hidden="true" />
						<span class="min-w-0 flex-1 truncate lg:sidebar-collapsed:sr-only">{t(item.label)}</span>
					</a>
				</li>
			{/each}
		</ul>
	</nav>

	<hr class="my-3 border-0 border-t-2 border-dashed border-white/20" />
	<ul class="grid grid-cols-1 gap-1">
		<li>
			<a href={link('/')} title={t('nav.website')} class="{base} text-board-fg/85 hover:bg-white/10 hover:text-board-fg">
				<House class="size-[19px] shrink-0" aria-hidden="true" />
				<span class="min-w-0 flex-1 truncate lg:sidebar-collapsed:sr-only">{t('nav.website')}</span>
			</a>
		</li>
		<li>
			<a href={link('/login')} title={t('navbar.logout')} class="{base} text-board-fg/85 hover:bg-white/10 hover:text-board-fg">
				<LogOut class="size-[19px] shrink-0" aria-hidden="true" />
				<span class="min-w-0 flex-1 truncate lg:sidebar-collapsed:sr-only">{t('navbar.logout')}</span>
			</a>
		</li>
	</ul>
</aside>
