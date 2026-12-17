<script>
	import Plus from '@lucide/svelte/icons/plus';
	import Check from '@lucide/svelte/icons/check';
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import BellOff from '@lucide/svelte/icons/bell-off';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Card from '$lib/components/Card.svelte';
	import DataTable from '$lib/components/DataTable.svelte';
	import Badge from '$lib/components/Badge.svelte';
	import Button from '$lib/components/Button.svelte';
	import Modal from '$lib/components/Modal.svelte';
	import Select from '$lib/components/Select.svelte';
	import Input from '$lib/components/Input.svelte';
	import Switch from '$lib/components/Switch.svelte';
	import Ring from '$lib/charts/Ring.svelte';
	import Bars from '$lib/charts/Bars.svelte';
	import { makeRooms, makeTasks, ROOM_STATUSES, TASK_TYPES, TASK_STATUSES, STAFF } from '$lib/data/hotel.js';
	import { toast } from '$lib/stores/toast.svelte.js';
	import { t } from '$lib/i18n/index.svelte.js';

	const RTONE = { clean: 'bg-[var(--ok-bg)] text-[var(--ok)]', dirty: 'bg-[var(--warn-bg)] text-[var(--warn)]', inspecting: 'bg-[var(--info-bg)] text-[var(--info)]', broken: 'bg-[var(--bad-bg)] text-[var(--bad)]' };
	const BTONE = { clean: 'success', dirty: 'warning', inspecting: 'info', broken: 'danger' };
	const TTONE = { todo: 'neutral', doing: 'warning', done: 'success' };
	const COLORS = { clean: 'var(--ok)', dirty: 'var(--warn)', inspecting: 'var(--info)', broken: 'var(--bad)' };

	let rooms = $state(makeRooms());
	let tasks = $state(makeTasks());
	let filter = $state('all');
	let seq = 33;

	const floors = $derived([1, 2, 3, 4].map((f) => ({ f, rooms: rooms.filter((r) => r.floor === f) })));
	const counts = $derived(ROOM_STATUSES.map((s) => ({ key: s, n: rooms.filter((r) => r.status === s).length })));
	const occupied = $derived(rooms.filter((r) => r.occupied).length);
	const doneShare = $derived(tasks.filter((x) => x.status === 'done').length / tasks.length);
	const floorBars = $derived(floors.map((fl) => ({ label: `${t('rooms.floor')} ${fl.f}`, parts: ROOM_STATUSES.map((s) => fl.rooms.filter((r) => r.status === s).length) })));
	const barSeries = $derived(ROOM_STATUSES.map((s) => ({ label: t(`roomStatus.${s}`), color: COLORS[s] })));

	const columns = $derived([
		{ key: 'id', label: t('rooms.col.id'), sortable: true, hideBelow: /** @type {const} */ ('md') },
		{ key: 'room', label: t('rooms.col.room'), sortable: true },
		{ key: 'kind', label: t('rooms.col.task') },
		{ key: 'staff', label: t('rooms.col.staff'), sortable: true, hideBelow: /** @type {const} */ ('md') },
		{ key: 'due', label: t('rooms.col.due'), sortable: true, hideBelow: /** @type {const} */ ('sm') },
		{ key: 'status', label: t('rooms.col.status'), sortable: true }
	]);

	// Ubah status kamar
	let roomOpen = $state(false);
	/** @type {any} */
	let editRoom = $state(null);
	let roomForm = $state({ status: 'clean', dnd: false });
	/** @param {any} r */
	function pickRoom(r) {
		editRoom = r;
		roomForm = { status: r.status, dnd: r.dnd };
		roomOpen = true;
	}
	function saveRoom() {
		rooms = rooms.map((r) => (r.no === editRoom.no ? { ...r, status: roomForm.status, dnd: roomForm.dnd } : r));
		roomOpen = false;
		toast.success(t('rooms.statusSaved', { room: editRoom.no }));
	}

	// Tambah tugas
	let open = $state(false);
	let form = $state({ room: '101', kind: 'fullClean', staff: STAFF[0], priority: 'normal', due: '14.00' });
	let errors = $state(/** @type {Record<string, string>} */ ({}));
	function openNew() {
		form = { room: '101', kind: 'fullClean', staff: STAFF[0], priority: 'normal', due: '14.00' };
		errors = {};
		open = true;
	}
	function save() {
		errors = {};
		if (!/^([01]\d|2[0-3])\.[0-5]\d$/.test(form.due)) errors.due = t('validation.time');
		if (Object.keys(errors).length) return;
		tasks = [{ id: `HK-${String(seq++).padStart(3, '0')}`, room: Number(form.room), kind: form.kind, staff: form.staff, priority: form.priority, status: 'todo', due: form.due }, ...tasks];
		open = false;
		toast.success(t('toast.created'));
	}
	/** @param {string} id */
	function done(id) {
		tasks = tasks.map((x) => (x.id === id ? { ...x, status: 'done' } : x));
		toast.success(t('rooms.taskDone'));
	}
	/** @param {string} id */
	function remove(id) {
		tasks = tasks.filter((x) => x.id !== id);
		toast.success(t('toast.deleted'));
	}
</script>

<svelte:head><title>{t('nav.kamar')} · {t('brand.name')}</title></svelte:head>

<PageHeader title={t('rooms.title')} plate={t('rooms.plate')}>
	{#snippet actions()}
		<Button data-testid="open-modal" onclick={openNew}><Plus class="size-4" aria-hidden="true" />{t('rooms.addTask')}</Button>
	{/snippet}
</PageHeader>

<div class="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
	<Card title={t('rooms.byStatus')}>
		<div class="flex h-3 overflow-hidden rounded-full bg-surface-2" role="img" aria-label={t('rooms.byStatus')}>
			{#each counts as c (c.key)}<span style="width:{(c.n / rooms.length) * 100}%;background:{COLORS[c.key]}" title="{t(`roomStatus.${c.key}`)}: {c.n}"></span>{/each}
		</div>
		<ul class="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
			{#each counts as c (c.key)}
				<li class="flex items-center gap-2 text-muted"><span class="size-2.5 rounded-sm" style="background:{COLORS[c.key]}"></span><span class="flex-1 truncate">{t(`roomStatus.${c.key}`)}</span><span class="font-medium text-fg tabular-nums">{c.n}</span></li>
			{/each}
		</ul>
		<p class="mt-2 text-xs text-muted tabular-nums">{t('rooms.occupied', { n: occupied, total: rooms.length })}</p>
	</Card>
	<Card title={t('rooms.taskProgress')}>
		<div class="flex items-center gap-4">
			<Ring value={doneShare} label="{Math.round(doneShare * 100)}%" size={96} ariaLabel={t('rooms.taskProgress')} />
			<ul class="text-xs text-muted">
				{#each TASK_STATUSES as s (s)}<li class="tabular-nums"><span class="font-semibold text-fg">{tasks.filter((x) => x.status === s).length}</span> {t(`taskStatus.${s}`)}</li>{/each}
			</ul>
		</div>
	</Card>
	<Card title={t('rooms.byFloor')}><Bars data={floorBars} series={barSeries} height={120} mini legend={false} ariaLabel={t('rooms.byFloor')} /></Card>
</div>

<Card title={t('rooms.map')}>
	<div class="mb-4 flex flex-wrap gap-1.5" role="group" aria-label={t('rooms.filter')}>
		{#each ['all', ...ROOM_STATUSES] as s (s)}
			<button type="button" aria-pressed={filter === s} onclick={() => (filter = s)} class="h-9 rounded-[8px] border-[1.5px] px-3 text-sm {filter === s ? 'border-primary bg-primary text-primary-fg' : 'border-line text-muted hover:text-fg'}">{s === 'all' ? t('rooms.all') : t(`roomStatus.${s}`)}</button>
		{/each}
	</div>
	<div class="grid grid-cols-1 gap-4">
		{#each floors as fl (fl.f)}
			<div class="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
				<span class="plate shrink-0 sm:mt-3 sm:w-24 sm:justify-center">{t('rooms.floor')} {fl.f}</span>
				<ul class="grid flex-1 grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-12">
					{#each fl.rooms as r (r.no)}
						<li class="{filter !== 'all' && filter !== r.status ? 'opacity-30' : ''}">
							<button type="button" onclick={() => pickRoom(r)} class="relative flex h-16 w-full flex-col items-center justify-center rounded-[10px] border-[1.5px] border-transparent text-center transition hover:border-fg/40 {RTONE[r.status]}" aria-label="{t('rooms.room')} {r.no}, {t(`roomStatus.${r.status}`)}{r.occupied ? `, ${t('rooms.occ')}` : ''}">
								<span class="text-base font-semibold tabular-nums">{r.no}</span>
								<span class="text-[10px] leading-tight">{t(`roomStatus.${r.status}`)}</span>
								{#if r.occupied}<span class="absolute top-1.5 right-1.5 size-2 rounded-full bg-current" title={t('rooms.occ')}></span>{/if}
								{#if r.dnd}<BellOff class="absolute top-1 left-1 size-3" aria-hidden="true" />{/if}
							</button>
						</li>
					{/each}
				</ul>
			</div>
		{/each}
	</div>
	<p class="mt-4 text-xs text-muted">{t('rooms.legend')}</p>
</Card>

<Card class="mt-4" title={t('rooms.tasks')}>
	<DataTable rows={tasks} {columns} searchKeys={['id', 'room', 'staff']} searchPlaceholder={t('rooms.search')} pageSize={8}>
		{#snippet cell(row, col)}
			{#if col.key === 'id'}
				<span class="text-xs text-muted tabular-nums">{row.id}</span>
			{:else if col.key === 'room'}
				<span class="plate">{row.room}</span>
			{:else if col.key === 'kind'}
				<span class="text-fg">{t(`task.${row.kind}`)}</span>{#if row.priority === 'high'}<Badge tone="danger" class="ml-2">{t('rooms.high')}</Badge>{/if}
			{:else if col.key === 'staff'}
				<span class="text-muted">{row.staff}</span>
			{:else if col.key === 'due'}
				<span class="tabular-nums">{row.due}</span>
			{:else if col.key === 'status'}
				<Badge tone={/** @type {any} */ (TTONE[row.status])} dot>{t(`taskStatus.${row.status}`)}</Badge>
			{/if}
		{/snippet}
		{#snippet actions(row)}
			<div class="inline-flex gap-1">
				{#if row.status !== 'done'}<Button variant="ghost" size="icon" class="size-10" aria-label={t('rooms.markDone')} title={t('rooms.markDone')} onclick={() => done(row.id)}><Check class="size-4" aria-hidden="true" /></Button>{/if}
				<Button variant="ghost" size="icon" class="size-10 text-[var(--bad)]" aria-label={t('action.delete')} title={t('action.delete')} onclick={() => remove(row.id)}><Trash2 class="size-4" aria-hidden="true" /></Button>
			</div>
		{/snippet}
	</DataTable>
</Card>

<Modal bind:open={roomOpen} title="{t('rooms.room')} {editRoom?.no ?? ''}" size="sm">
	<div class="grid grid-cols-1 gap-4">
		<Select label={t('rooms.col.status')} bind:value={roomForm.status} options={ROOM_STATUSES.map((s) => ({ value: s, label: t(`roomStatus.${s}`) }))} />
		<Switch bind:checked={roomForm.dnd} label={t('rooms.dnd')} />
	</div>
	{#snippet footer()}
		<Button variant="ghost" onclick={() => (roomOpen = false)}>{t('action.cancel')}</Button>
		<Button onclick={saveRoom}>{t('action.save')}</Button>
	{/snippet}
</Modal>

<Modal bind:open title={t('rooms.addTask')}>
	<form id="task-form" class="grid grid-cols-1 gap-4" onsubmit={(e) => { e.preventDefault(); save(); }} novalidate>
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<Select label={t('rooms.col.room')} bind:value={form.room} options={rooms.map((r) => ({ value: String(r.no), label: String(r.no) }))} />
			<Select label={t('rooms.col.task')} bind:value={form.kind} options={TASK_TYPES.map((k) => ({ value: k, label: t(`task.${k}`) }))} />
			<Select label={t('rooms.col.staff')} bind:value={form.staff} options={STAFF.map((s) => ({ value: s, label: s }))} />
			<Select label={t('rooms.priority')} bind:value={form.priority} options={['normal', 'high'].map((p) => ({ value: p, label: t(`rooms.${p}`) }))} />
		</div>
		<Input label={t('rooms.col.due')} bind:value={form.due} placeholder="14.00" error={errors.due} required />
	</form>
	{#snippet footer()}
		<Button variant="ghost" onclick={() => (open = false)}>{t('action.cancel')}</Button>
		<Button type="submit" form="task-form">{t('action.save')}</Button>
	{/snippet}
</Modal>
