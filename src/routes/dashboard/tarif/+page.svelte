<script>
	import Plus from '@lucide/svelte/icons/plus';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Card from '$lib/components/Card.svelte';
	import DataTable from '$lib/components/DataTable.svelte';
	import Badge from '$lib/components/Badge.svelte';
	import Button from '$lib/components/Button.svelte';
	import Modal from '$lib/components/Modal.svelte';
	import Input from '$lib/components/Input.svelte';
	import Select from '$lib/components/Select.svelte';
	import Bars from '$lib/charts/Bars.svelte';
	import { makeRateRows, ROOM_TYPES, SEASONS, BREAKFAST, TODAY } from '$lib/data/hotel.js';
	import { formatRupiah, formatRupiahShort, formatDate, monthShort } from '$lib/utils/format.js';
	import { toast } from '$lib/stores/toast.svelte.js';
	import { i18n, t } from '$lib/i18n/index.svelte.js';

	let rows = $state(makeRateRows());
	let type = $state('all');
	let seq = 1;

	const list = $derived(type === 'all' ? rows : rows.filter((r) => r.type === type));
	const typeOptions = $derived([{ value: 'all', label: t('tariff.allTypes') }, ...ROOM_TYPES.map((r) => ({ value: r.code, label: t(`roomType.${r.code}`) }))]);
	const seasonOptions = $derived(SEASONS.map((s) => ({ value: s.key, label: t(`season.${s.key}`) })));
	const compare = $derived(ROOM_TYPES.map((r) => ({ label: t(`roomType.${r.code}`), parts: [r.weekday, r.weekend - r.weekday] })));
	const monthMult = $derived(
		Array.from({ length: 12 }, (_, m) => {
			const start = `2026-${String(m + 1).padStart(2, '0')}-01`;
			const end = `2026-${String(m + 1).padStart(2, '0')}-28`;
			const mult = Math.max(...SEASONS.filter((s) => s.from <= end && s.to >= start && s.key !== 'regular').map((s) => s.mult), 1);
			return { label: monthShort(m, i18n.intl), parts: [Math.round(mult * 100)] };
		})
	);
	const current = SEASONS.find((s) => s.from <= TODAY && s.to >= TODAY && s.key !== 'regular');
	const columns = $derived([
		{ key: 'season', label: t('tariff.col.season'), sortable: true },
		{ key: 'type', label: t('tariff.col.type'), sortable: true, hideBelow: /** @type {const} */ ('sm') },
		{ key: 'from', label: t('tariff.col.period'), sortable: true, hideBelow: /** @type {const} */ ('md') },
		{ key: 'weekday', label: t('tariff.col.weekday'), sortable: true, align: /** @type {const} */ ('right') },
		{ key: 'weekend', label: t('tariff.col.weekend'), sortable: true, align: /** @type {const} */ ('right'), hideBelow: /** @type {const} */ ('sm') },
		{ key: 'minStay', label: t('tariff.col.minStay'), align: /** @type {const} */ ('right'), hideBelow: /** @type {const} */ ('lg') },
		{ key: 'active', label: t('tariff.col.status') }
	]);

	let open = $state(false);
	let confirmOpen = $state(false);
	let editingId = $state(/** @type {string | null} */ (null));
	let deletingId = $state(/** @type {string | null} */ (null));
	const blank = () => ({ type: 'teduh', season: 'regular', from: TODAY, to: '2027-01-31', weekday: '485000', weekend: '565000', minStay: '1' });
	let form = $state(blank());
	let errors = $state(/** @type {Record<string, string>} */ ({}));
	function openNew() {
		editingId = null;
		form = blank();
		errors = {};
		open = true;
	}
	/** @param {any} r */
	function openEdit(r) {
		editingId = r.id;
		form = { type: r.type, season: r.season, from: r.from, to: r.to, weekday: String(r.weekday), weekend: String(r.weekend), minStay: String(r.minStay) };
		errors = {};
		open = true;
	}
	function save() {
		errors = {};
		const wd = Number(form.weekday);
		const we = Number(form.weekend);
		if (!(wd > 0)) errors.weekday = t('validation.positive');
		if (!(we > 0)) errors.weekend = t('validation.positive');
		if (!form.from || !form.to || form.to < form.from) errors.to = t('validation.dateOrder');
		if (Object.keys(errors).length) return;
		const patch = { type: form.type, season: form.season, from: form.from, to: form.to, weekday: wd, weekend: we, minStay: Number(form.minStay) || 1, active: form.to >= TODAY };
		if (editingId) {
			rows = rows.map((r) => (r.id === editingId ? { ...r, ...patch } : r));
			toast.success(t('toast.updated'));
		} else {
			rows = [{ id: `TRF-baru-${seq++}`, ...patch }, ...rows];
			toast.success(t('toast.created'));
		}
		open = false;
	}
	function remove() {
		rows = rows.filter((r) => r.id !== deletingId);
		confirmOpen = false;
		toast.success(t('toast.deleted'));
	}
</script>

<svelte:head><title>{t('nav.tarif')} · {t('brand.name')}</title></svelte:head>

<PageHeader title={t('tariff.title')} plate={t('tariff.plate')}>
	{#snippet actions()}
		<Button data-testid="open-modal" onclick={openNew}><Plus class="size-4" aria-hidden="true" />{t('tariff.add')}</Button>
	{/snippet}
</PageHeader>

<div class="mb-4 grid grid-cols-1 gap-3 lg:grid-cols-3">
	<Card title={t('tariff.baseRates')}>
		<Bars data={compare} series={[{ label: t('tariff.col.weekday'), color: 'var(--c1)' }, { label: t('tariff.weekendExtra'), color: 'var(--c2)' }]} format={(v) => formatRupiahShort(v, i18n.intl)} height={170} ariaLabel={t('tariff.baseRates')} />
	</Card>
	<Card title={t('tariff.seasonYear')}>
		<Bars data={monthMult} series={[{ label: t('tariff.multiplier'), color: 'var(--c3)' }]} format={(v) => `${v}%`} height={150} legend={false} ariaLabel={t('tariff.seasonYear')} />
		<p class="mt-2 text-xs text-muted">{current ? t('tariff.now', { name: t(`season.${current.key}`), pct: Math.round(current.mult * 100) }) : t('tariff.nowRegular')}</p>
	</Card>
	<Card title={t('tariff.breakfast')}>
		<ul class="grid grid-cols-1 gap-2.5">
			{#each BREAKFAST as b (b.key)}
				<li class="flex items-baseline gap-2 text-sm">
					<span class="text-fg">{t(`tariff.pkg.${b.key}`)}</span>
					<span class="leader" aria-hidden="true"></span>
					<span class="font-medium text-fg tabular-nums">{formatRupiah(b.price)}</span>
				</li>
			{/each}
		</ul>
	</Card>
</div>

<Card>
	<DataTable rows={list} {columns} searchKeys={['season', 'type', 'id']} searchPlaceholder={t('tariff.search')} pageSize={10}>
		{#snippet toolbar()}
			<Select bind:value={type} options={typeOptions} aria-label={t('tariff.filterType')} class="w-48" />
		{/snippet}
		{#snippet cell(row, col)}
			{#if col.key === 'season'}
				<span class="font-medium text-fg">{t(`season.${row.season}`)}</span>
				<span class="block text-xs text-muted sm:hidden">{t(`roomType.${row.type}`)}</span>
			{:else if col.key === 'type'}
				<span class="text-muted">{t(`roomType.${row.type}`)}</span>
			{:else if col.key === 'from'}
				<span class="text-xs text-muted tabular-nums">{formatDate(row.from, 'medium', i18n.intl)} → {formatDate(row.to, 'medium', i18n.intl)}</span>
			{:else if col.key === 'weekday'}
				<span class="font-semibold text-fg tabular-nums">{formatRupiah(row.weekday)}</span>
			{:else if col.key === 'weekend'}
				<span class="text-fg tabular-nums">{formatRupiah(row.weekend)}</span>
			{:else if col.key === 'minStay'}
				<span class="tabular-nums">{row.minStay} {t('tariff.nightUnit')}</span>
			{:else if col.key === 'active'}
				<Badge tone={row.active ? 'success' : 'neutral'} dot>{row.active ? t('tariff.active') : t('tariff.ended')}</Badge>
			{/if}
		{/snippet}
		{#snippet actions(row)}
			<div class="inline-flex gap-1">
				<Button variant="ghost" size="icon" class="size-10" aria-label={t('action.edit')} title={t('action.edit')} onclick={() => openEdit(row)}><Pencil class="size-4" aria-hidden="true" /></Button>
				<Button variant="ghost" size="icon" class="size-10 text-[var(--bad)]" aria-label={t('action.delete')} title={t('action.delete')} onclick={() => { deletingId = row.id; confirmOpen = true; }}><Trash2 class="size-4" aria-hidden="true" /></Button>
			</div>
		{/snippet}
	</DataTable>
</Card>

<Modal bind:open title={editingId ? t('tariff.edit') : t('tariff.add')}>
	<form id="rate-form" class="grid grid-cols-1 gap-4" onsubmit={(e) => { e.preventDefault(); save(); }} novalidate>
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<Select label={t('tariff.col.type')} bind:value={form.type} options={ROOM_TYPES.map((r) => ({ value: r.code, label: t(`roomType.${r.code}`) }))} />
			<Select label={t('tariff.col.season')} bind:value={form.season} options={seasonOptions} />
			<Input label={t('tariff.from')} type="date" bind:value={form.from} />
			<Input label={t('tariff.to')} type="date" bind:value={form.to} error={errors.to} />
			<Input label={t('tariff.col.weekday')} type="number" min="0" step="5000" bind:value={form.weekday} error={errors.weekday} required />
			<Input label={t('tariff.col.weekend')} type="number" min="0" step="5000" bind:value={form.weekend} error={errors.weekend} required />
		</div>
		<Input label={t('tariff.col.minStay')} type="number" min="1" bind:value={form.minStay} />
	</form>
	{#snippet footer()}
		<Button variant="ghost" onclick={() => (open = false)}>{t('action.cancel')}</Button>
		<Button type="submit" form="rate-form">{t('action.save')}</Button>
	{/snippet}
</Modal>

<Modal bind:open={confirmOpen} title={t('confirm.deleteTitle')} size="sm">
	<p class="text-sm text-muted">{t('confirm.deleteText', { item: deletingId ?? '' })}</p>
	{#snippet footer()}
		<Button variant="ghost" onclick={() => (confirmOpen = false)}>{t('action.cancel')}</Button>
		<Button variant="danger" onclick={remove}>{t('action.delete')}</Button>
	{/snippet}
</Modal>
