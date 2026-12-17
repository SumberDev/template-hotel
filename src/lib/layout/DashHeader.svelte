<script>
	/** Header konten dashboard (tanpa topbar terpisah). data-testid="sidebar-toggle" WAJIB dipertahankan. */
	import Menu from '@lucide/svelte/icons/menu';
	import PanelLeft from '@lucide/svelte/icons/panel-left';
	import Breadcrumb from './Breadcrumb.svelte';
	import ThemeToggle from './ThemeToggle.svelte';
	import LangToggle from './LangToggle.svelte';
	import { ui } from '$lib/stores/ui.svelte.js';
	import { t } from '$lib/i18n/index.svelte.js';
	import { initials } from '$lib/utils/format.js';

	const userName = 'Rina Kusuma';
</script>

<header class="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-1.5 bg-page/90 px-3 backdrop-blur-md sm:px-5 lg:px-6">
	<button
		type="button"
		data-testid="sidebar-toggle"
		class="grid size-10 shrink-0 place-items-center rounded-[10px] border-[1.5px] border-line bg-surface text-fg transition hover:bg-surface-2"
		aria-controls="app-sidebar"
		aria-expanded={ui.desktop ? !ui.collapsed : ui.mobileOpen}
		aria-label={t('a11y.toggleSidebar')}
		onclick={() => ui.toggleSidebar()}
	>
		<Menu class="size-5 lg:hidden" aria-hidden="true" />
		<PanelLeft class="hidden size-5 lg:block" aria-hidden="true" />
	</button>

	<Breadcrumb class="ml-1 flex-1" />

	<div class="flex shrink-0 items-center gap-1">
		<LangToggle />
		<ThemeToggle />
		<div class="ml-1 flex items-center gap-2.5 border-l-2 border-dashed border-line pl-3">
			<span class="grid size-9 place-items-center rounded-[10px] bg-accent text-xs font-semibold text-accent-fg font-[family-name:var(--font-display)]">{initials(userName)}</span>
			<span class="hidden leading-tight md:block">
				<span class="block text-sm font-medium text-fg">{userName}</span>
				<span class="block text-xs text-muted">{t('navbar.role')}</span>
			</span>
		</div>
	</div>
</header>
