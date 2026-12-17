<script>
	import Plus from '@lucide/svelte/icons/plus';
	import LogIn from '@lucide/svelte/icons/log-in';
	import LogOut from '@lucide/svelte/icons/log-out';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Card from '$lib/components/Card.svelte';
	import DataTable from '$lib/components/DataTable.svelte';
	import Badge from '$lib/components/Badge.svelte';
	import Button from '$lib/components/Button.svelte';
	import Modal from '$lib/components/Modal.svelte';
	import Input from '$lib/components/Input.svelte';
	import Select from '$lib/components/Select.svelte';
	import Textarea from '$lib/components/Textarea.svelte';
	import Ring from '$lib/charts/Ring.svelte';
	import HBars from '$lib/charts/HBars.svelte';
	import Stat from '$lib/components/Stat.svelte';
	import { makeGuests, ROOM_TYPES, TODAY, addDays, typeOf, calcTotal } from '$lib/data/hotel.js';
	import { formatRupiah, formatDate } from '$lib/utils/format.js';
	import { toast } from '$lib/stores/toast.svelte.js';
	import { i18n, t } from '$lib/i18n/index.svelte.js';

	const TONE = { pending: 'warning', confirmed: 'primary', checkedin: 'success', checkedout: 'neutral', cancelled: 'danger' };
	let rows = $state(makeGuests());
	let seq = 1001;
	let filter = $state('all');

	const list = $derived(filter === 'all' ? rows : rows.filter((r) => r.status === filter));
	const arrivalsToday = $derived(rows.filter((r) => r.checkIn === TODAY));
	const checkedToday = $derived(arrivalsToday.filter((r) => r.status === 'checkedin' || r.status === 'checkedout').length);
	const depositSpark = $derived(rows.filter((r) => r.status === 'checkedin' || r.status === 'confirmed').slice(0, 14).map((r) => r.deposit));
	const deposit = $derived(rows.filter((r) => r.status === 'checkedin' || r.status === 'confirmed').reduce((s, r) => s + r.deposit, 0));
	const inHouse = $derived(rows.filter((r) => r.status === 'checkedin').length);
	const requests = $derived.by(() => {
		/** @type {Record<string, number>} */
		const m = {};
		for (const r of rows) if (r.request && !r.request.startsWith('Tidak ada')) m[r.request] = (m[r.request] ?? 0) + 1;
		return Object.entries(m)
			.map(([label, value]) => ({ label, value }))
			.sort((a, b) => b.value - a.value)
			.slice(0, 4);
	});
	const filterOptions = $derived([{ value: 'all', label: t('res.allStatus') }, ...['pending', 'confirmed', 'checkedin', 'checkedout'].map((s) => ({ value: s, label: t(`status.${s}`) }))]);
	const columns = $derived([
		{ key: 'guest', label: t('guests.col.guest'), sortable: true },
		{ key: 'room', label: t('guests.col.room'), sortable: true, hideBelow: /** @type {const} */ ('sm') },
		{ key: 'checkIn', label: t('guests.col.stay'), sortable: true },
		{ key: 'deposit', label: t('guests.col.deposit'), sortable: true, align: /** @type {const} */ ('right'), hideBelow: /** @type {const} */ ('md') },
		{ key: 'request', label: t('guests.col.request'), hideBelow: /** @type {const} */ ('lg') },
		{ key: 'status', label: t('guests.col.status'), sortable: true }
	]);

	/** @param {string} id @param {'checkedin'|'checkedout'} next */
	function move(id, next) {
		rows = rows.map((r) => (r.id === id ? { ...r, status: next } : r));
		toast.success(t(next === 'checkedin' ? 'guests.checkedIn' : 'guests.checkedOut'));
	}

	let open = $state(false);
	const blank = () => ({ guest: '', phone: '', type: 'teduh', nights: '1', deposit: '200000', request: '' });
	let form = $state(blank());
	let errors = $state(/** @type {Record<string, string>} */ ({}));
	function openNew() {
		form = blank();
		errors = {};
		open = true;
	}
	function save() {
		errors = {};
		if (form.guest.trim().length < 3) errors.guest = t('validation.required');
		if (!/^08\d{8,11}$/.test(form.phone.replace(/[\s-]/g, ''))) errors.phone = t('validation.phone');
		const nights = Number(form.nights);
		if (!Number.isInteger(nights) || nights < 1) errors.nights = t('validation.positive');
		const dep = Number(form.deposit);
		if (!Number.isFinite(dep) || dep < 0) errors.deposit = t('validation.integer');
		if (Object.keys(errors).length) return;
		const rt = typeOf(form.type);
		rows = [
			{ id: `TMU-2612-${seq++}`, guest: form.guest.trim(), phone: form.phone, city: 'Yogyakarta', type: form.type, room: rt.first, checkIn: TODAY, checkOut: addDays(TODAY, nights), nights, pax: 1, channel: 'direct', status: 'checkedin', total: calcTotal(form.type, TODAY, nights), deposit: dep, request: form.request || 'Tidak ada permintaan khusus' },
			...rows
		];
		open = false;
		toast.success(t('toast.created'));
	}
</script>

<svelte:head><title>{t('nav.tamu')} · {t('brand.name')}</title></svelte:head>

<PageHeader title={t('guests.title')} plate={t('guests.plate')}>
	{#snippet actions()}
		<Button data-testid="open-modal" onclick={openNew}><Plus class="size-4" aria-hidden="true" />{t('guests.add')}</Button>
	{/snippet}
</PageHeader>

<div class="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
	<Card title={t('guests.checkinToday')}>
		<div class="flex items-center gap-4">
			<Ring value={arrivalsToday.length ? checkedToday / arrivalsToday.length : 0} label="{checkedToday}/{arrivalsToday.length}" size={96} ariaLabel={t('guests.checkinToday')} />
			<p class="text-xs text-muted"><span class="text-base font-semibold text-fg tabular-nums">{inHouse}</span> {t('guests.inHouse')}</p>
		</div>
	</Card>
	<Stat label={t('guests.depositHeld')} value={formatRupiah(deposit)} hint={t('guests.depositHint')} spark={depositSpark} />
	<Card title={t('guests.topRequests')}><HBars data={requests} /></Card>
</div>

<Card>
	<DataTable rows={list} {columns} searchKeys={['id', 'guest', 'phone', 'request']} searchPlaceholder={t('guests.search')} pageSize={10}>
		{#snippet toolbar()}
			<Select bind:value={filter} options={filterOptions} aria-label={t('res.filterStatus')} class="w-44" />
		{/snippet}
		{#snippet cell(row, col)}
			{#if col.key === 'guest'}
				<span class="block font-medium text-fg">{row.guest}</span>
				<span class="block text-xs text-muted tabular-nums">{row.phone}</span>
			{:else if col.key === 'room'}
				<span class="plate mr-1.5">{row.room}</span><span class="text-muted">{t(`roomType.${row.type}`)}</span>
			{:else if col.key === 'checkIn'}
				<span class="tabular-nums">{formatDate(row.checkIn, 'medium', i18n.intl)}</span>
				<span class="block text-xs text-muted tabular-nums">{t('guests.until')} {formatDate(row.checkOut, 'medium', i18n.intl)}</span>
			{:else if col.key === 'deposit'}
				<span class="tabular-nums">{row.deposit ? formatRupiah(row.deposit) : t('guests.none')}</span>
			{:else if col.key === 'request'}
				<span class="block max-w-[16rem] truncate text-muted" title={row.request}>{row.request}</span>
			{:else if col.key === 'status'}
				<Badge tone={/** @type {any} */ (TONE[row.status])} dot>{t(`status.${row.status}`)}</Badge>
			{/if}
		{/snippet}
		{#snippet actions(row)}
			{#if row.status === 'confirmed' || row.status === 'pending'}
				<Button size="sm" variant="outline" onclick={() => move(row.id, 'checkedin')}><LogIn class="size-4" aria-hidden="true" />{t('guests.checkIn')}</Button>
			{:else if row.status === 'checkedin'}
				<Button size="sm" variant="outline" onclick={() => move(row.id, 'checkedout')}><LogOut class="size-4" aria-hidden="true" />{t('guests.checkOut')}</Button>
			{/if}
		{/snippet}
	</DataTable>
</Card>

<Modal bind:open title={t('guests.add')}>
	<form id="guest-form" class="grid grid-cols-1 gap-4" onsubmit={(e) => { e.preventDefault(); save(); }} novalidate>
		<Input label={t('guests.col.guest')} bind:value={form.guest} required error={errors.guest} />
		<Input label={t('booking.phone')} type="tel" bind:value={form.phone} required error={errors.phone} placeholder="0812-5550-0132" />
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
			<Select label={t('guests.col.room')} bind:value={form.type} options={ROOM_TYPES.map((r) => ({ value: r.code, label: t(`roomType.${r.code}`) }))} class="sm:col-span-1" />
			<Input label={t('guests.nights')} type="number" min="1" bind:value={form.nights} error={errors.nights} />
			<Input label={t('guests.col.deposit')} type="number" min="0" step="50000" bind:value={form.deposit} error={errors.deposit} />
		</div>
		<Textarea label={t('guests.col.request')} bind:value={form.request} rows={2} />
	</form>
	{#snippet footer()}
		<Button variant="ghost" onclick={() => (open = false)}>{t('action.cancel')}</Button>
		<Button type="submit" form="guest-form">{t('action.save')}</Button>
	{/snippet}
</Modal>
