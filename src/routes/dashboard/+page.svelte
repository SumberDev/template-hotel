<script>
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Card from '$lib/components/Card.svelte';
	import Badge from '$lib/components/Badge.svelte';
	import Button from '$lib/components/Button.svelte';
	import Drawer from '$lib/components/Drawer.svelte';
	import Stat from '$lib/components/Stat.svelte';
	import Bars from '$lib/charts/Bars.svelte';
	import Ring from '$lib/charts/Ring.svelte';
	import Spark from '$lib/charts/Spark.svelte';
	import LineChart from '$lib/charts/LineChart.svelte';
	import Donut from '$lib/charts/Donut.svelte';
	import HBars from '$lib/charts/HBars.svelte';
	import Heat from '$lib/charts/Heat.svelte';
	import {
		TODAY, addDays, makeBoard, ARRIVALS_PER_HOUR, WAIT_MINUTES, REVENUE_7D, OCC_WEEK, OCC_WEEK_PREV,
		STACK_7D, CHANNEL_SHARE, makeHeat, ROOM_TYPES
	} from '$lib/data/hotel.js';
	import { formatRupiah, formatRupiahShort, formatDate, weekdayShort, dayMonth } from '$lib/utils/format.js';
	import { toast } from '$lib/stores/toast.svelte.js';
	import { i18n, t } from '$lib/i18n/index.svelte.js';
	import { link } from '$lib/utils/paths.js';

	const COLS = /** @type {const} */ (['arriving', 'inhouse', 'departing', 'cleaning']);
	const NEXT = { arriving: 'inhouse', inhouse: 'departing', departing: 'cleaning', cleaning: null };
	const COL_TONE = { arriving: 'var(--c2)', inhouse: 'var(--c1)', departing: 'var(--c3)', cleaning: 'var(--c5)' };
	let cards = $state(makeBoard());
	/** @type {any} */
	let picked = $state(null);
	let drawer = $state(false);

	const byCol = $derived(Object.fromEntries(COLS.map((c) => [c, cards.filter((x) => x.col === c)])));
	const chan = { direct: 'success', wa: 'primary', ota: 'warning', corporate: 'info' };

	/** @param {any} c */
	function open(c) {
		picked = c;
		drawer = true;
	}
	function advance() {
		if (!picked) return;
		const next = NEXT[/** @type {keyof typeof NEXT} */ (picked.col)];
		const name = picked.guest;
		if (next) {
			cards = cards.map((c) => (c.id === picked.id ? { ...c, col: next } : c));
			toast.success(t('board.moved', { name, state: t(`board.state.${next}`) }));
		} else {
			cards = cards.filter((c) => c.id !== picked.id);
			toast.success(t('board.ready', { room: picked.room }));
		}
		drawer = false;
	}

	const days7 = Array.from({ length: 7 }, (_, i) => addDays(TODAY, i - 6));
	const dayLabels = $derived(days7.map((d) => weekdayShort(d, i18n.intl)));
	const hourBars = $derived(ARRIVALS_PER_HOUR.map((v, i) => ({ label: String(12 + i), parts: [v] })));
	const typeColors = ['var(--c4)', 'var(--c1)', 'var(--c2)', 'var(--c3)'];
	const series = $derived(ROOM_TYPES.map((r, i) => ({ label: t(`roomType.${r.code}`), color: typeColors[i] })));
	const stack = $derived(STACK_7D.map((parts, i) => ({ label: dayLabels[i], parts })));
	const occNow = $derived(OCC_WEEK.map((v, i) => ({ label: dayLabels[i], value: v })));
	const occPrev = $derived(OCC_WEEK_PREV.map((v, i) => ({ label: dayLabels[i], value: v })));
	const channels = $derived(CHANNEL_SHARE.map((c, i) => ({ label: t(`channel.${c.key}`), value: c.value, color: ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c5)'][i] })));
	const weekByType = $derived(ROOM_TYPES.map((r, i) => ({ label: t(`roomType.${r.code}`), value: STACK_7D.reduce((s, d) => s + d[i], 0) })).sort((a, b) => b.value - a.value));
	const heatDays = Array.from({ length: 14 }, (_, i) => addDays(TODAY, i));
	const heat = $derived(makeHeat(14).map((h) => ({ label: t(`roomType.${h.code}`), values: h.values })));
	const heatCols = $derived(heatDays.map((d) => dayMonth(d, i18n.intl).split(' ')[0]));
	const peak = Math.max(...ARRIVALS_PER_HOUR);
	const arrivalsTotal = ARRIVALS_PER_HOUR.reduce((a, b) => a + b, 0);
	const waitAvg = Math.round(WAIT_MINUTES.reduce((a, b) => a + b, 0) / WAIT_MINUTES.length);
	const rev = REVENUE_7D;
</script>

<svelte:head><title>{t('nav.dashboard')} · {t('brand.name')}</title></svelte:head>

<PageHeader title={t('dashboard.title')} plate={formatDate(TODAY, 'full', i18n.intl)}>
	{#snippet actions()}
		<Button href={link('/dashboard/reservasi')} variant="primary">{t('dashboard.newReservation')}<ArrowRight class="size-4" aria-hidden="true" /></Button>
	{/snippet}
</PageHeader>

<!-- Pita grafik ringkas -->
<div class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
	<Card title={t('dashboard.arrivalsPerHour')} class="p-0">
		<div class="mt-1">
			<p class="text-xl font-semibold tabular-nums">{arrivalsTotal} <span class="text-xs font-normal text-muted">{t('dashboard.guestsUnit')}</span></p>
			<Bars data={hourBars} series={[{ label: t('dashboard.arrivalsPerHour'), color: 'var(--c1)' }]} mini height={90} legend={false} ariaLabel={t('dashboard.arrivalsPerHour')} highlight={hourBars.findIndex((b) => b.parts[0] === peak)} class="mt-2" />
			<p class="mt-1 text-xs text-muted">{t('dashboard.peak', { hour: 12 + ARRIVALS_PER_HOUR.indexOf(peak) })}</p>
		</div>
	</Card>
	<Card title={t('dashboard.waitTime')}>
		<p class="text-xl font-semibold tabular-nums">{waitAvg} <span class="text-xs font-normal text-muted">{t('dashboard.minutes')}</span></p>
		<Spark data={WAIT_MINUTES} color="var(--c3)" class="mt-2 h-14 w-full" />
		<p class="mt-1 text-xs text-muted">{t('dashboard.waitNote', { max: Math.max(...WAIT_MINUTES) })}</p>
	</Card>
	<Card title={t('dashboard.occupancyVsTarget')}>
		<div class="flex items-center gap-4">
			<Ring value={25 / 32} target={0.85} label="78%" sub={t('dashboard.target', { n: 85 })} size={104} ariaLabel={t('dashboard.occupancyVsTarget')} />
			<ul class="min-w-0 text-xs text-muted">
				<li><span class="text-base font-semibold text-fg tabular-nums">25</span> / 32 {t('dashboard.roomsUnit')}</li>
				<li class="mt-1 tabular-nums">{t('dashboard.roomsLeft', { n: 7 })}</li>
			</ul>
		</div>
	</Card>
	<Stat class="xl:self-stretch" label={t('dashboard.transactions')} value={formatRupiah(rev[6])} delta={rev[6] / rev[5] - 1} hint={t('dashboard.vsYesterday')} spark={rev} />
</div>

<!-- Papan antrean -->
<section class="mt-5" aria-label={t('dashboard.board.title')}>
	<h2 class="sr-only">{t('dashboard.board.title')}</h2>
	<div class="no-scrollbar -mx-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-3 pb-2 sm:mx-0 sm:px-0 xl:grid xl:grid-cols-4 xl:overflow-visible" data-testid="board">
		{#each COLS as col (col)}
			<div class="flex max-h-[34rem] w-[82%] shrink-0 snap-start flex-col rounded-[10px] border-[1.5px] border-dashed border-line bg-surface sm:w-[46%] xl:w-auto">
				<header class="flex items-center justify-between gap-2 border-b-2 border-dashed border-line px-4 py-3" style="box-shadow: inset 0 3px 0 {COL_TONE[col]}">
					<h3 class="text-sm font-semibold text-fg">{t(`dashboard.board.${col}`)}</h3>
					<span class="plate">{byCol[col].length}</span>
				</header>
				<ul class="grid min-h-0 flex-1 grid-cols-1 content-start gap-2 overflow-y-auto p-2.5">
					{#each byCol[col] as c (c.id)}
						<li>
							<button type="button" onclick={() => open(c)} class="w-full rounded-[10px] border-[1.5px] border-line bg-page p-3 text-left transition hover:border-primary">
								<span class="flex items-center justify-between gap-2">
									<span class="plate">{c.room}</span>
									<span class="text-xs text-muted tabular-nums">{c.time}</span>
								</span>
								<span class="mt-2 block truncate text-sm font-medium text-fg">{c.guest}</span>
								<span class="mt-0.5 block truncate text-xs text-muted">{t(`roomType.${c.type}`)} · {t('dashboard.nights', { n: c.nights })}</span>
								<span class="mt-2 flex items-center justify-between gap-2">
									<Badge tone={/** @type {any} */ (chan[c.channel])}>{t(`channel.${c.channel}`)}</Badge>
									<span class="text-xs tabular-nums {c.balance ? 'font-medium text-[var(--warn)]' : 'text-muted'}">{c.balance ? formatRupiahShort(c.balance, i18n.intl) : t('board.paid')}</span>
								</span>
							</button>
						</li>
					{:else}
						<li class="px-3 py-8 text-center text-sm text-muted">{t('board.empty')}</li>
					{/each}
				</ul>
			</div>
		{/each}
	</div>
</section>

<!-- Tren mingguan -->
<div class="mt-5 grid grid-cols-1 gap-3 xl:grid-cols-3">
	<Card title={t('dashboard.occupancyWeek')} class="xl:col-span-2">
		<ul class="mb-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
			<li class="flex items-center gap-1.5"><span class="h-0.5 w-4 rounded bg-primary"></span>{t('dashboard.thisWeek')}</li>
			<li class="flex items-center gap-1.5"><span class="h-0.5 w-4 rounded border-t-2 border-dashed border-[var(--accent)]"></span>{t('dashboard.lastWeek')}</li>
		</ul>
		<LineChart data={occNow} compare={occPrev} format={(v) => `${Math.round(v)}%`} height={210} max={100} ariaLabel={t('dashboard.occupancyWeek')} />
	</Card>
	<Card title={t('dashboard.channels')}>
		<Donut data={channels} centerValue="100%" centerLabel={t('dashboard.bookings')} format={(v) => `${v}%`} ariaLabel={t('dashboard.channels')} />
	</Card>
	<Card title={t('dashboard.revenueByType')} class="xl:col-span-2">
		<Bars data={stack} {series} format={(v) => formatRupiahShort(v, i18n.intl)} height={200} w={640} ariaLabel={t('dashboard.revenueByType')} />
	</Card>
	<Card title={t('dashboard.typeRanking')}>
		<HBars data={weekByType} format={(v) => formatRupiahShort(v, i18n.intl)} />
	</Card>
	<Card title={t('dashboard.heat')} class="xl:col-span-3">
		<Heat rows={heat} cols={heatCols} ariaLabel={t('dashboard.heat')} />
	</Card>
</div>

<Drawer bind:open={drawer} title={picked?.guest ?? ''} plate={picked ? `${t('board.room')} ${picked.room}` : ''}>
	{#if picked}
		<dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 text-sm">
			<dt class="text-muted">{t('board.status')}</dt>
			<dd><Badge tone="primary" dot>{t(`board.state.${picked.col}`)}</Badge></dd>
			<dt class="text-muted">{t('board.type')}</dt>
			<dd class="text-fg">{t(`roomType.${picked.type}`)}</dd>
			<dt class="text-muted">{t('board.time')}</dt>
			<dd class="text-fg tabular-nums">{picked.time} · {t('dashboard.nights', { n: picked.nights })}</dd>
			<dt class="text-muted">{t('board.channel')}</dt>
			<dd class="text-fg">{t(`channel.${picked.channel}`)}</dd>
			<dt class="text-muted">{t('board.balance')}</dt>
			<dd class="text-fg tabular-nums">{picked.balance ? formatRupiah(picked.balance) : t('board.paid')}</dd>
			<dt class="text-muted">{t('board.note')}</dt>
			<dd class="text-fg">{picked.note}</dd>
		</dl>
	{/if}
	{#snippet footer()}
		<Button variant="ghost" onclick={() => (drawer = false)}>{t('action.close')}</Button>
		{#if picked}<Button onclick={advance}>{t(`board.action.${picked.col}`)}</Button>{/if}
	{/snippet}
</Drawer>
