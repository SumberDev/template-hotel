<script>
	/** Pratinjau hidup: potongan UI dashboard asli (daftar kedatangan) yang bergulir pelan. Dekoratif. */
	import Badge from '$lib/components/Badge.svelte';
	import Ring from '$lib/charts/Ring.svelte';
	import Spark from '$lib/charts/Spark.svelte';
	import { makeBoard, ARRIVALS_PER_HOUR } from '$lib/data/hotel.js';
	import { t } from '$lib/i18n/index.svelte.js';
	import { formatRupiah } from '$lib/utils/format.js';

	/** @type {{ class?: string }} */
	let { class: klass = '' } = $props();
	const cards = makeBoard().filter((c) => c.col === 'arriving' || c.col === 'inhouse');
	const loop = [...cards, ...cards];
	const tone = { arriving: 'warning', inhouse: 'success' };
</script>

<div class="dash-ui flex h-full min-h-0 flex-col gap-3 {klass}" aria-hidden="true" inert>
	<div class="grid grid-cols-[auto_1fr] items-center gap-4 rounded-[10px] border-[1.5px] border-dashed border-line bg-surface p-4">
		<Ring value={0.78} target={0.85} label="78%" sub={t('dashboard.occupancy')} size={92} ariaLabel={t('dashboard.occupancy')} />
		<div class="min-w-0">
			<p class="text-xs text-muted">{t('dashboard.arrivalsPerHour')}</p>
			<Spark data={ARRIVALS_PER_HOUR} class="mt-1 h-12 w-full" />
		</div>
	</div>
	<div class="relative min-h-0 flex-1 overflow-hidden rounded-[10px] border-[1.5px] border-dashed border-line bg-surface">
		<p class="absolute top-0 right-0 left-0 z-10 flex items-center justify-between border-b-2 border-dashed border-line bg-surface px-4 py-3 text-sm font-semibold text-fg">
			{t('dashboard.board.arriving')} <span class="plate">{t('auth.preview.live')}</span>
		</p>
		<ul class="absolute inset-x-0 top-12 grid grid-cols-1 gap-2 px-3 pt-2" style="animation: scroll-up 38s linear infinite">
			{#each loop as c, i (i)}
				<li class="flex items-center gap-3 rounded-[10px] bg-surface-2 p-3">
					<span class="plate shrink-0">{c.room}</span>
					<span class="min-w-0 flex-1">
						<span class="block truncate text-sm font-medium text-fg">{c.guest}</span>
						<span class="block truncate text-xs text-muted">{t(`roomType.${c.type}`)} · {c.time}</span>
					</span>
					<span class="shrink-0 text-right">
						<Badge tone={tone[/** @type {'arriving'|'inhouse'} */ (c.col)]} dot>{t(`board.state.${c.col}`)}</Badge>
						<span class="mt-1 block text-xs text-muted tabular-nums">{c.balance ? formatRupiah(c.balance) : t('board.paid')}</span>
					</span>
				</li>
			{/each}
		</ul>
	</div>
</div>
