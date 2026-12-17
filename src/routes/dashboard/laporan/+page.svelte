<script>
	import Download from '@lucide/svelte/icons/download';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Card from '$lib/components/Card.svelte';
	import DataTable from '$lib/components/DataTable.svelte';
	import Button from '$lib/components/Button.svelte';
	import Stat from '$lib/components/Stat.svelte';
	import LineChart from '$lib/charts/LineChart.svelte';
	import Bars from '$lib/charts/Bars.svelte';
	import Select from '$lib/components/Select.svelte';
	import { makeDailyReport, MONTHS_OCC_2026, MONTHS_OCC_2025, CHANNEL_SHARE, TOTAL_ROOMS } from '$lib/data/hotel.js';
	import Donut from '$lib/charts/Donut.svelte';
	import { formatRupiah, formatRupiahShort, formatDate, monthShort } from '$lib/utils/format.js';
	import { toast } from '$lib/stores/toast.svelte.js';
	import { i18n, t } from '$lib/i18n/index.svelte.js';

	const daily = makeDailyReport(30).reverse();
	let range = $state('30');
	const rows = $derived(daily.slice(0, Number(range)));
	const asc = $derived([...rows].reverse());
	const sum = (/** @type {number[]} */ a) => a.reduce((x, y) => x + y, 0);
	const sold = $derived(sum(rows.map((r) => r.sold)));
	const revenue = $derived(sum(rows.map((r) => r.revenue)));
	const occ = $derived(sold / (rows.length * TOTAL_ROOMS));
	const adr = $derived(Math.round(revenue / Math.max(1, sold)));
	const revpar = $derived(Math.round(revenue / (rows.length * TOTAL_ROOMS)));
	const prevAdr = $derived(Math.round(adr * 0.94));
	const prevRevpar = $derived(Math.round(revpar * 0.9));
	const months = $derived(MONTHS_OCC_2026.map((v, i) => ({ label: monthShort(i, i18n.intl), value: v })));
	const monthsPrev = $derived(MONTHS_OCC_2025.map((v, i) => ({ label: monthShort(i, i18n.intl), value: v })));
	const adrBars = $derived(asc.slice(-14).map((r) => ({ label: formatDate(r.date, 'short', i18n.intl).slice(0, 5), parts: [r.adr] })));
	const channels = $derived(CHANNEL_SHARE.map((c, i) => ({ label: t(`channel.${c.key}`), value: c.value, color: ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c5)'][i] })));
	const rangeOptions = $derived([{ value: '7', label: t('report.last7') }, { value: '14', label: t('report.last14') }, { value: '30', label: t('report.last30') }]);
	const columns = $derived([
		{ key: 'date', label: t('report.col.date'), sortable: true },
		{ key: 'sold', label: t('report.col.sold'), sortable: true, align: /** @type {const} */ ('right') },
		{ key: 'occ', label: t('report.col.occ'), sortable: true, align: /** @type {const} */ ('right') },
		{ key: 'adr', label: 'ADR', sortable: true, align: /** @type {const} */ ('right'), hideBelow: /** @type {const} */ ('sm') },
		{ key: 'revpar', label: 'RevPAR', sortable: true, align: /** @type {const} */ ('right'), hideBelow: /** @type {const} */ ('md') },
		{ key: 'revenue', label: t('report.col.revenue'), sortable: true, align: /** @type {const} */ ('right') }
	]);
	const sparkOcc = $derived(asc.map((r) => r.occ * 100));
	const sparkAdr = $derived(asc.map((r) => r.adr));
	const sparkRev = $derived(asc.map((r) => r.revpar));
</script>

<svelte:head><title>{t('nav.laporan')} · {t('brand.name')}</title></svelte:head>

<PageHeader title={t('report.title')} plate={t('report.plate')}>
	{#snippet actions()}
		<Select bind:value={range} options={rangeOptions} aria-label={t('report.range')} class="w-44" />
		<Button variant="outline" onclick={() => toast.success(t('report.exported'))}><Download class="size-4" aria-hidden="true" />{t('action.export')}</Button>
	{/snippet}
</PageHeader>

<div class="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
	<Stat label={t('report.occupancy')} value="{(occ * 100).toFixed(1).replace('.', i18n.locale === 'id' ? ',' : '.')}%" delta={0.052} hint={t('report.vsPrev')} spark={sparkOcc} />
	<Stat label={t('report.adr')} value={formatRupiah(adr)} delta={adr / prevAdr - 1} hint={t('report.vsPrev')} spark={sparkAdr} />
	<Stat label={t('report.revpar')} value={formatRupiah(revpar)} delta={revpar / prevRevpar - 1} hint={t('report.vsPrev')} spark={sparkRev} />
	<Stat label={t('report.revenue')} value={formatRupiahShort(revenue, i18n.intl)} delta={0.083} hint={t('report.vsPrev')} />
</div>

<div class="mb-4 grid grid-cols-1 gap-3 xl:grid-cols-3">
	<Card title={t('report.trend')} class="xl:col-span-2">
		<ul class="mb-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
			<li class="flex items-center gap-1.5"><span class="h-0.5 w-4 rounded bg-primary"></span>2026</li>
			<li class="flex items-center gap-1.5"><span class="h-0.5 w-4 rounded border-t-2 border-dashed border-[var(--accent)]"></span>2025</li>
		</ul>
		<LineChart data={months} compare={monthsPrev} format={(v) => `${Math.round(v)}%`} height={220} max={100} ariaLabel={t('report.trend')} />
	</Card>
	<Card title={t('dashboard.channels')}>
		<Donut data={channels} centerValue="100%" centerLabel={t('dashboard.bookings')} format={(v) => `${v}%`} ariaLabel={t('dashboard.channels')} />
	</Card>
	<Card title={t('report.adrDaily')} class="xl:col-span-3">
		<Bars data={adrBars} series={[{ label: 'ADR', color: 'var(--c1)' }]} format={(v) => formatRupiahShort(v, i18n.intl)} height={170} w={1000} legend={false} ariaLabel={t('report.adrDaily')} />
	</Card>
</div>

<Card title={t('report.daily')}>
	<DataTable {rows} {columns} searchKeys={['date']} searchPlaceholder={t('report.search')} pageSize={10} rowKey="id">
		{#snippet cell(row, col)}
			{#if col.key === 'date'}
				<span class="font-medium text-fg tabular-nums">{formatDate(row.date, 'medium', i18n.intl)}</span>
			{:else if col.key === 'sold'}
				<span class="tabular-nums">{row.sold} / {TOTAL_ROOMS}</span>
			{:else if col.key === 'occ'}
				<span class="inline-flex items-center justify-end gap-2 tabular-nums"><span class="hidden h-1.5 w-14 overflow-hidden rounded-full bg-surface-2 sm:inline-block"><span class="block h-full rounded-full bg-primary" style="width:{row.occ * 100}%"></span></span>{Math.round(row.occ * 100)}%</span>
			{:else if col.key === 'adr'}
				<span class="tabular-nums">{formatRupiah(row.adr)}</span>
			{:else if col.key === 'revpar'}
				<span class="tabular-nums">{formatRupiah(row.revpar)}</span>
			{:else if col.key === 'revenue'}
				<span class="font-semibold text-fg tabular-nums">{formatRupiah(row.revenue)}</span>
			{/if}
		{/snippet}
	</DataTable>
</Card>
