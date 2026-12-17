<script>
	import Plus from '@lucide/svelte/icons/plus';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import List from '@lucide/svelte/icons/list';
	import CalendarDays from '@lucide/svelte/icons/calendar-days';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Card from '$lib/components/Card.svelte';
	import DataTable from '$lib/components/DataTable.svelte';
	import Badge from '$lib/components/Badge.svelte';
	import Button from '$lib/components/Button.svelte';
	import Modal from '$lib/components/Modal.svelte';
	import Input from '$lib/components/Input.svelte';
	import Select from '$lib/components/Select.svelte';
	import Heat from '$lib/charts/Heat.svelte';
	import HBars from '$lib/charts/HBars.svelte';
	import Bars from '$lib/charts/Bars.svelte';
	import { makeReservations, ROOM_TYPES, CHANNELS, RES_STATUSES, TODAY, addDays, nightsBetween, calcTotal, typeOf } from '$lib/data/hotel.js';
	import { formatRupiah, formatDate, dayMonth } from '$lib/utils/format.js';
	import { toast } from '$lib/stores/toast.svelte.js';
	import { i18n, t } from '$lib/i18n/index.svelte.js';

	const TONE = { pending: 'warning', confirmed: 'primary', checkedin: 'success', checkedout: 'neutral', cancelled: 'danger' };
	const STATUS_COLOR = { pending: 'var(--c2)', confirmed: 'var(--c5)', checkedin: 'var(--c1)', checkedout: 'var(--c4)', cancelled: 'var(--c3)' };
	let rows = $state(makeReservations());
	let seq = 141;
	let status = $state('all');
	let channel = $state('all');
	let view = $state('list');

	const list = $derived(rows.filter((r) => (status === 'all' || r.status === status) && (channel === 'all' || r.channel === channel)));
	const statusCount = $derived(RES_STATUSES.map((s) => ({ key: s, n: rows.filter((r) => r.status === s).length })));
	const statusTotal = $derived(statusCount.reduce((a, b) => a + b.n, 0) || 1);
	const chanData = $derived(CHANNELS.map((c) => ({ label: t(`channel.${c}`), value: rows.filter((r) => r.channel === c).length })).sort((a, b) => b.value - a.value));
	const days = Array.from({ length: 14 }, (_, i) => addDays(TODAY, i));
	const arrivals = $derived(days.map((d) => ({ label: dayMonth(d, i18n.intl).split(' ')[0], parts: [rows.filter((r) => r.checkIn === d && r.status !== 'cancelled').length] })));
	const heat = $derived(
		ROOM_TYPES.map((rt) => ({
			label: t(`roomType.${rt.code}`),
			values: days.map((d) => Math.min(1, rows.filter((r) => r.type === rt.code && r.status !== 'cancelled' && r.checkIn <= d && r.checkOut > d).length / rt.count))
		}))
	);

	const statusOptions = $derived([{ value: 'all', label: t('res.allStatus') }, ...RES_STATUSES.map((s) => ({ value: s, label: t(`status.${s}`) }))]);
	const channelOptions = $derived([{ value: 'all', label: t('res.allChannels') }, ...CHANNELS.map((s) => ({ value: s, label: t(`channel.${s}`) }))]);
	const columns = $derived([
		{ key: 'id', label: t('res.col.id'), sortable: true, hideBelow: /** @type {const} */ ('lg') },
		{ key: 'guest', label: t('res.col.guest'), sortable: true },
		{ key: 'type', label: t('res.col.room'), hideBelow: /** @type {const} */ ('sm') },
		{ key: 'checkIn', label: t('res.col.checkIn'), sortable: true },
		{ key: 'checkOut', label: t('res.col.checkOut'), hideBelow: /** @type {const} */ ('md') },
		{ key: 'channel', label: t('res.col.channel'), hideBelow: /** @type {const} */ ('lg') },
		{ key: 'status', label: t('res.col.status'), sortable: true },
		{ key: 'total', label: t('res.col.total'), sortable: true, align: /** @type {const} */ ('right'), hideBelow: /** @type {const} */ ('md') }
	]);

	let open = $state(false);
	let confirmOpen = $state(false);
	let editingId = $state(/** @type {string | null} */ (null));
	let deletingId = $state(/** @type {string | null} */ (null));
	const blank = () => ({ guest: '', phone: '', type: 'kenanga', checkIn: TODAY, checkOut: addDays(TODAY, 2), pax: '2', channel: 'direct', status: 'confirmed' });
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
		form = { guest: r.guest, phone: r.phone, type: r.type, checkIn: r.checkIn, checkOut: r.checkOut, pax: String(r.pax), channel: r.channel, status: r.status };
		errors = {};
		open = true;
	}
	function save() {
		errors = {};
		if (form.guest.trim().length < 3) errors.guest = t('validation.required');
		if (!/^08\d{8,11}$/.test(form.phone.replace(/[\s-]/g, ''))) errors.phone = t('validation.phone');
		if (!form.checkIn) errors.checkIn = t('validation.required');
		if (!form.checkOut || form.checkOut <= form.checkIn) errors.checkOut = t('validation.dateOrder');
		if (Object.keys(errors).length) return;
		const nights = nightsBetween(form.checkIn, form.checkOut);
		const patch = { guest: form.guest.trim(), phone: form.phone, type: form.type, checkIn: form.checkIn, checkOut: form.checkOut, nights, pax: Number(form.pax), channel: form.channel, status: form.status, total: calcTotal(form.type, form.checkIn, nights) };
		if (editingId) {
			rows = rows.map((r) => (r.id === editingId ? { ...r, ...patch } : r));
			toast.success(t('toast.updated'));
		} else {
			rows = [{ id: `RSV-2612-${String(seq++).padStart(3, '0')}`, city: 'Yogyakarta', room: typeOf(form.type).first, deposit: 0, request: '', ...patch }, ...rows];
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

<svelte:head><title>{t('nav.reservasi')} · {t('brand.name')}</title></svelte:head>

<PageHeader title={t('res.title')} plate={t('res.plate')}>
	{#snippet actions()}
		<Button data-testid="open-modal" onclick={openNew}><Plus class="size-4" aria-hidden="true" />{t('res.add')}</Button>
	{/snippet}
</PageHeader>

<div class="mb-4 grid grid-cols-1 gap-3 lg:grid-cols-3">
	<Card title={t('res.byStatus')}>
		<div class="flex h-3 overflow-hidden rounded-full bg-surface-2" role="img" aria-label={t('res.byStatus')}>
			{#each statusCount as s (s.key)}<span style="width:{(s.n / statusTotal) * 100}%;background:{STATUS_COLOR[s.key]}" title="{t(`status.${s.key}`)}: {s.n}"></span>{/each}
		</div>
		<ul class="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
			{#each statusCount as s (s.key)}
				<li class="flex items-center gap-2 text-muted"><span class="size-2.5 rounded-sm" style="background:{STATUS_COLOR[s.key]}"></span><span class="flex-1 truncate">{t(`status.${s.key}`)}</span><span class="font-medium text-fg tabular-nums">{s.n}</span></li>
			{/each}
		</ul>
	</Card>
	<Card title={t('res.byChannel')}><HBars data={chanData} /></Card>
	<Card title={t('res.arrivals14')}><Bars data={arrivals} series={[{ label: t('res.arrivals14'), color: 'var(--c1)' }]} mini height={110} legend={false} ariaLabel={t('res.arrivals14')} /></Card>
</div>

<Card>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-3">
		<div class="inline-flex rounded-[10px] border-[1.5px] border-line p-0.5" role="group" aria-label={t('res.view')}>
			<button type="button" aria-pressed={view === 'list'} onclick={() => (view = 'list')} class="inline-flex h-9 items-center gap-1.5 rounded-[8px] px-3 text-sm {view === 'list' ? 'bg-primary text-primary-fg' : 'text-muted hover:text-fg'}"><List class="size-4" aria-hidden="true" />{t('res.viewList')}</button>
			<button type="button" aria-pressed={view === 'calendar'} onclick={() => (view = 'calendar')} class="inline-flex h-9 items-center gap-1.5 rounded-[8px] px-3 text-sm {view === 'calendar' ? 'bg-primary text-primary-fg' : 'text-muted hover:text-fg'}"><CalendarDays class="size-4" aria-hidden="true" />{t('res.viewCalendar')}</button>
		</div>
		<p class="hidden text-xs text-muted sm:block">{formatDate(TODAY, 'long', i18n.intl)}</p>
	</div>

	{#if view === 'calendar'}
		<Heat rows={heat} cols={days.map((d) => dayMonth(d, i18n.intl).split(' ')[0])} ariaLabel={t('res.viewCalendar')} />
		<p class="mt-3 text-xs text-muted">{t('res.calendarNote')}</p>
	{:else}
		<DataTable rows={list} {columns} searchKeys={['id', 'guest', 'phone']} searchPlaceholder={t('res.search')} pageSize={10}>
			{#snippet toolbar()}
				<Select bind:value={status} options={statusOptions} aria-label={t('res.filterStatus')} class="w-40" />
				<Select bind:value={channel} options={channelOptions} aria-label={t('res.filterChannel')} class="w-40" />
			{/snippet}
			{#snippet cell(row, col)}
				{#if col.key === 'id'}
					<span class="text-xs font-medium text-muted tabular-nums">{row.id}</span>
				{:else if col.key === 'guest'}
					<span class="block font-medium text-fg">{row.guest}</span>
					<span class="block text-xs text-muted tabular-nums">{row.phone}</span>
				{:else if col.key === 'type'}
					<span class="plate mr-1.5">{row.room}</span><span class="text-muted">{t(`roomType.${row.type}`)}</span>
				{:else if col.key === 'checkIn'}
					<span class="tabular-nums">{formatDate(row.checkIn, 'medium', i18n.intl)}</span>
				{:else if col.key === 'checkOut'}
					<span class="text-muted tabular-nums">{formatDate(row.checkOut, 'medium', i18n.intl)}</span>
				{:else if col.key === 'channel'}
					<span class="text-muted">{t(`channel.${row.channel}`)}</span>
				{:else if col.key === 'status'}
					<Badge tone={/** @type {any} */ (TONE[row.status])} dot>{t(`status.${row.status}`)}</Badge>
				{:else if col.key === 'total'}
					<span class="font-semibold text-fg tabular-nums">{formatRupiah(row.total)}</span>
				{/if}
			{/snippet}
			{#snippet actions(row)}
				<div class="inline-flex gap-1">
					<Button variant="ghost" size="icon" class="size-10" aria-label={t('action.edit')} title={t('action.edit')} onclick={() => openEdit(row)}><Pencil class="size-4" aria-hidden="true" /></Button>
					<Button variant="ghost" size="icon" class="size-10 text-[var(--bad)]" aria-label={t('action.delete')} title={t('action.delete')} onclick={() => { deletingId = row.id; confirmOpen = true; }}><Trash2 class="size-4" aria-hidden="true" /></Button>
				</div>
			{/snippet}
		</DataTable>
	{/if}
</Card>

<Modal bind:open title={editingId ? t('res.edit') : t('res.add')}>
	<form id="res-form" class="grid grid-cols-1 gap-4" onsubmit={(e) => { e.preventDefault(); save(); }} novalidate>
		<Input label={t('res.col.guest')} bind:value={form.guest} required error={errors.guest} />
		<Input label={t('booking.phone')} type="tel" bind:value={form.phone} required error={errors.phone} placeholder="0812-5550-0132" />
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<Input label={t('res.col.checkIn')} type="date" bind:value={form.checkIn} required error={errors.checkIn} />
			<Input label={t('res.col.checkOut')} type="date" bind:value={form.checkOut} required error={errors.checkOut} />
		</div>
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<Select label={t('res.col.room')} bind:value={form.type} options={ROOM_TYPES.map((r) => ({ value: r.code, label: t(`roomType.${r.code}`) }))} />
			<Select label={t('booking.pax')} bind:value={form.pax} options={[1, 2, 3, 4].map((n) => ({ value: String(n), label: String(n) }))} />
			<Select label={t('res.col.channel')} bind:value={form.channel} options={CHANNELS.map((c) => ({ value: c, label: t(`channel.${c}`) }))} />
			<Select label={t('res.col.status')} bind:value={form.status} options={RES_STATUSES.map((s) => ({ value: s, label: t(`status.${s}`) }))} />
		</div>
	</form>
	{#snippet footer()}
		<Button variant="ghost" onclick={() => (open = false)}>{t('action.cancel')}</Button>
		<Button type="submit" form="res-form">{t('action.save')}</Button>
	{/snippet}
</Modal>

<Modal bind:open={confirmOpen} title={t('confirm.deleteTitle')} size="sm">
	<p class="text-sm text-muted">{t('confirm.deleteText', { item: deletingId ?? '' })}</p>
	{#snippet footer()}
		<Button variant="ghost" onclick={() => (confirmOpen = false)}>{t('action.cancel')}</Button>
		<Button variant="danger" onclick={remove}>{t('action.delete')}</Button>
	{/snippet}
</Modal>
