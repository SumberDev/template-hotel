<script>
	import { onMount } from 'svelte';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import MapPin from '@lucide/svelte/icons/map-pin';
	import Phone from '@lucide/svelte/icons/phone';
	import MessageCircle from '@lucide/svelte/icons/message-circle';
	import Button from '$lib/components/Button.svelte';
	import Logo from '$lib/layout/Logo.svelte';
	import ThemeToggle from '$lib/layout/ThemeToggle.svelte';
	import LangToggle from '$lib/layout/LangToggle.svelte';
	import ThreeCanvas from '$lib/three/ThreeCanvas.svelte';
	import Photo from '$lib/landing/Photo.svelte';
	import Squiggle from '$lib/landing/Squiggle.svelte';
	import StayMap from '$lib/landing/StayMap.svelte';
	import HeroFallback from '$lib/landing/HeroFallback.svelte';
	import BookingModal from '$lib/landing/BookingModal.svelte';
	import { booking } from '$lib/stores/booking.svelte.js';
	import { t, tm } from '$lib/i18n/index.svelte.js';
	import { link } from '$lib/utils/paths.js';
	import { formatRupiah } from '$lib/utils/format.js';
	import { ROOM_TYPES, BREAKFAST } from '$lib/data/hotel.js';
	import { base } from '$app/paths';

	const rooms = $derived(tm('landing.rooms.items'));
	const roomPhotos = /** @type {const} */ (['foto-03', 'foto-01', 'foto-10', 'foto-07']);
	const roomAlt = ['landing.alt.room1', 'landing.alt.room2', 'landing.alt.room3', 'landing.alt.room4'];
	const roomPos = ['50% 60%', '50% 55%', '50% 30%', '50% 50%'];
	let sel = $state(1);
	let flagNear = $state(false);
	/** @param {HTMLElement} node */
	function near(node) {
		const io = new IntersectionObserver(([e]) => {
			if (e.isIntersecting) {
				flagNear = true;
				io.disconnect();
			}
		}, { rootMargin: '400px' });
		io.observe(node);
		return { destroy: () => io.disconnect() };
	}
	/** null = belum diketahui (SSR); true = layar lebar. Hanya satu kanvas 3D yang dipasang. */
	let wide = $state(/** @type {boolean | null} */ (null));
	/** Di layar kecil, 3D dipasang setelah jeda atau sentuhan pertama agar halaman terasa ringan. */
	let mobile3d = $state(false);

	const breakfast = $derived(tm('landing.breakfast.items'));
	const dishes = $derived(tm('landing.breakfast.dishes'));
	const whys = $derived(tm('landing.why.items'));
	const whyPhotos = /** @type {const} */ (['foto-10', 'foto-04', 'foto-07', 'foto-03']);
	const whyAlt = ['landing.alt.why1', 'landing.alt.why2', 'landing.alt.why3', 'landing.alt.why4'];
	const whyPos = ['70% 40%', '30% 60%', '50% 50%', '40% 40%'];
	const reviews = $derived(tm('landing.reviews.items'));
	const reviewPhotos = /** @type {const} */ (['foto-03', 'foto-01', 'foto-04', 'foto-10', 'foto-07']);
	const faqs = $derived(tm('landing.faq.items'));
	const hours = $derived(tm('landing.hours.items'));

	let rv = $state(0);
	let paused = $state(false);
	let reduced = $state(true);
	onMount(() => {
		reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const mq = window.matchMedia('(min-width: 1024px)');
		wide = mq.matches;
		const onMq = (/** @type {MediaQueryListEvent} */ e) => (wide = e.matches);
		mq.addEventListener('change', onMq);
		const go = () => (mobile3d = true);
		const delay = setTimeout(go, 6000);
		window.addEventListener('pointerdown', go, { once: true });
		window.addEventListener('scroll', go, { once: true, passive: true });
		const id = setInterval(() => {
			if (!paused && !reduced && !document.hidden) rv = (rv + 1) % 5;
		}, 7500);
		return () => {
			clearInterval(id);
			mq.removeEventListener('change', onMq);
			clearTimeout(delay);
			window.removeEventListener('pointerdown', go);
			window.removeEventListener('scroll', go);
		};
	});
	/** @param {number} d */
	const go = (d) => (rv = (rv + d + 5) % 5);

	const navItems = [
		['#kamar', 'landing.nav.rooms'],
		['#promo', 'landing.nav.promo'],
		['#alasan', 'landing.nav.why'],
		['#ulasan', 'landing.nav.reviews'],
		['#lokasi', 'landing.nav.location'],
		['#faq', 'landing.nav.faq']
	];
</script>

<svelte:head>
	<title>{t('landing.title')}</title>
</svelte:head>

<header class="sticky top-0 z-40 border-b-2 border-dashed border-line bg-page/92 backdrop-blur-md">
	<div class="mx-auto flex h-16 max-w-[1280px] items-center gap-2 px-3 sm:gap-3 sm:px-6">
		<Logo class="max-sm:[&>span:last-child]:sr-only" />
		<nav class="mx-auto hidden items-center gap-1 lg:flex" aria-label={t('a11y.mainNav')}>
			{#each navItems as [href, key] (href)}
				<a {href} class="rounded-[8px] px-3 py-2 font-[family-name:var(--font-display)] text-sm text-muted transition hover:bg-surface-2 hover:text-fg">{t(key)}</a>
			{/each}
		</nav>
		<div class="ml-auto flex items-center gap-0.5 sm:gap-1 lg:ml-0">
			<LangToggle />
			<ThemeToggle />
			<Button size="sm" variant="accent" class="ml-1" onclick={() => booking.show()}>{t('landing.nav.book')}</Button>
			<a href={link('/login')} class="ml-1 inline-flex h-9 items-center rounded-[8px] px-2 font-[family-name:var(--font-display)] text-xs text-muted underline-offset-4 hover:text-fg hover:underline">{t('landing.nav.staff')}</a>
		</div>
	</div>
</header>

<main id="main">
	<!-- 1. HERO: mosaik foto + adegan 3D -->
	<section class="mx-auto max-w-[1280px] px-4 pt-8 pb-10 sm:px-6 lg:pt-12 lg:pb-14" aria-labelledby="hero-title">
		<div class="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
			<h1 id="hero-title" class="text-[clamp(2.1rem,4.2vw,3.6rem)] leading-[1.12] font-semibold tracking-tight text-fg lg:col-span-8">
				{t('landing.hero.h1a')}
				<span class="hi">{t('landing.hero.h1hi')}</span>
				{t('landing.hero.h1b')}
				<Squiggle>{t('landing.hero.h1c')}</Squiggle>
			</h1>
			<div class="lg:col-span-4">
				<p class="text-[1.0625rem] leading-relaxed text-muted">{t('landing.hero.lead')}</p>
				<div class="mt-5 flex flex-wrap gap-3">
					<Button size="lg" onclick={() => booking.show()}>{t('landing.hero.book')}<ArrowRight class="size-4" aria-hidden="true" /></Button>
					<Button size="lg" variant="outline" href="#kamar">{t('landing.hero.rates')}</Button>
				</div>
			</div>
		</div>

		<!-- desktop: mosaik -->
		<div class="mt-9 hidden gap-3 lg:grid lg:h-[520px] lg:grid-cols-12 lg:grid-rows-[3fr_2fr]">
			<figure class="relative col-span-3 overflow-hidden rounded-[10px] border-[1.5px] border-line bg-surface p-1.5">
				<div class="size-full overflow-hidden rounded-[6px]"><Photo name="foto-01" altKey="landing.alt.hero1" eager sizes="25vw" pos="40% 50%" /></div>
				<figcaption class="absolute bottom-3 left-3 rounded-[6px] bg-surface px-2 py-1 font-[family-name:var(--font-display)] text-xs text-fg">{t('landing.hero.cap1')}</figcaption>
			</figure>
			<div class="paper relative col-span-6 row-span-2 overflow-hidden rounded-[10px] border-[1.5px] border-dashed border-line bg-surface-2">
				<div class="absolute inset-0">
				{#if wide === true}
				<ThreeCanvas load={() => import('$lib/three/scenes/room.js')} label={t('landing.hero.visual')} class="size-full">
					{#snippet fallback()}<div class="grid size-full place-items-center p-6"><HeroFallback /></div>{/snippet}
				</ThreeCanvas>
				{:else}<div class="grid size-full place-items-center p-6"><HeroFallback /></div>{/if}
				</div>
				<span class="plate absolute top-3 left-3 bg-surface-2">{t('landing.hero.plate')}</span>
			</div>
			<figure class="relative col-span-3 overflow-hidden rounded-[10px] border-[1.5px] border-line bg-surface p-1.5">
				<div class="size-full overflow-hidden rounded-[6px]"><Photo name="foto-02" altKey="landing.alt.hero2" eager sizes="25vw" pos="50% 40%" /></div>
				<figcaption class="absolute bottom-3 left-3 rounded-[6px] bg-surface px-2 py-1 font-[family-name:var(--font-display)] text-xs text-fg">{t('landing.hero.cap2')}</figcaption>
			</figure>
			<figure class="relative col-span-3 overflow-hidden rounded-[10px] border-[1.5px] border-line bg-surface p-1.5">
				<div class="size-full overflow-hidden rounded-[6px]"><Photo name="foto-10" altKey="landing.alt.hero3" eager sizes="25vw" pos="50% 30%" /></div>
				<figcaption class="absolute bottom-3 left-3 rounded-[6px] bg-surface px-2 py-1 font-[family-name:var(--font-display)] text-xs text-fg">{t('landing.hero.cap3')}</figcaption>
			</figure>
			<figure class="relative col-span-3 overflow-hidden rounded-[10px] border-[1.5px] border-line bg-surface p-1.5">
				<div class="size-full overflow-hidden rounded-[6px]"><Photo name="foto-07" altKey="landing.alt.hero4" sizes="25vw" pos="50% 60%" /></div>
				<figcaption class="absolute bottom-3 left-3 rounded-[6px] bg-surface px-2 py-1 font-[family-name:var(--font-display)] text-xs text-fg">{t('landing.hero.cap4')}</figcaption>
			</figure>
		</div>

		<!-- mobile: 3D lalu pita foto yang bisa digeser -->
		<div class="mt-7 lg:hidden">
			<div class="paper relative aspect-[5/4] overflow-hidden rounded-[10px] border-[1.5px] border-dashed border-line bg-surface-2">
				<div class="absolute inset-0">
				{#if wide === false && mobile3d}
				<ThreeCanvas load={() => import('$lib/three/scenes/room.js')} label={t('landing.hero.visual')} class="size-full">
					{#snippet fallback()}<div class="grid size-full place-items-center p-4"><HeroFallback /></div>{/snippet}
				</ThreeCanvas>
				{:else}<div class="grid size-full place-items-center p-4"><HeroFallback /></div>{/if}
				</div>
			</div>
			<ul class="no-scrollbar -mx-4 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1" aria-label={t('landing.hero.ribbon')}>
				{#each [['foto-01', 'landing.alt.hero1', 'landing.hero.cap1'], ['foto-02', 'landing.alt.hero2', 'landing.hero.cap2'], ['foto-10', 'landing.alt.hero3', 'landing.hero.cap3'], ['foto-07', 'landing.alt.hero4', 'landing.hero.cap4']] as [n, alt, cap] (n)}
					<li class="relative aspect-[4/3] w-[72%] shrink-0 snap-start overflow-hidden rounded-[10px] border-[1.5px] border-line bg-surface p-1.5 sm:w-[44%]">
						<div class="size-full overflow-hidden rounded-[6px]"><Photo name={/** @type {any} */ (n)} altKey={alt} sizes="72vw" /></div>
						<span class="absolute bottom-3 left-3 rounded-[6px] bg-surface px-2 py-1 font-[family-name:var(--font-display)] text-xs text-fg">{t(cap)}</span>
					</li>
				{/each}
			</ul>
		</div>
	</section>

	<!-- 2. Foto lebar + sambutan -->
	<section class="relative border-y-2 border-dashed border-line" aria-labelledby="welcome-title">
		<div class="relative w-full overflow-hidden">
			<div class="relative h-[460px] w-full sm:h-[480px] lg:h-[540px]">
				<Photo name="foto-04" altKey="landing.alt.lobby" sizes="100vw" pos="50% 55%" />
			</div>
			<div class="absolute inset-x-0 bottom-0 z-10 mx-auto max-w-[1280px] px-4 pb-6 sm:px-6 sm:pb-8">
			<div class="max-w-lg rounded-[10px] border-[1.5px] border-line bg-surface p-5 sm:p-7 lg:ml-6">
				<span class="plate">{t('landing.welcome.plate')}</span>
				<h2 id="welcome-title" class="mt-3 text-2xl font-semibold text-fg sm:text-3xl">{t('landing.welcome.title')}</h2>
				<p class="mt-3 text-[1.0625rem] leading-relaxed text-muted">{t('landing.welcome.text')}</p>
			</div>
			</div>
		</div>
	</section>

	<!-- 3. Kamar & tarif -->
	<section id="kamar" class="mx-auto max-w-[1280px] scroll-mt-20 px-4 py-14 sm:px-6 lg:py-20" aria-labelledby="rooms-title">
		<div class="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
			<div class="lg:col-span-7 lg:row-start-1">
				<span class="plate">{t('landing.rooms.plate')}</span>
				<h2 id="rooms-title" class="mt-3 max-w-xl text-[clamp(1.8rem,3.2vw,2.7rem)] leading-tight font-semibold text-fg">
					{t('landing.rooms.title1')} <span class="hi">{t('landing.rooms.titleHi')}</span>
				</h2>
				<ul class="mt-7 grid grid-cols-1 gap-2.5" aria-label={t('landing.rooms.listLabel')}>
					{#each ROOM_TYPES as rt, i (rt.code)}
						<li>
							<button
								type="button"
								aria-pressed={sel === i}
								onclick={() => (sel = i)}
								class="w-full rounded-[10px] border-[1.5px] p-4 text-left transition {sel === i ? 'border-primary bg-primary-soft' : 'border-dashed border-line hover:border-primary/60'}"
							>
								<span class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
									<span class="plate shrink-0">{t('landing.no', { n: i + 1 })}</span>
									<span class="min-w-0 font-[family-name:var(--font-display)] text-lg font-semibold text-fg">{rooms[i]?.name}</span>
									<span class="leader hidden sm:block" aria-hidden="true"></span>
									<span class="ml-auto shrink-0 font-[family-name:var(--font-display)] text-base font-semibold text-fg tabular-nums">{formatRupiah(rt.weekday)}</span>
								</span>
								<span class="mt-1.5 block text-sm text-muted">{rooms[i]?.meta}</span>
								<span class="mt-1 block font-[family-name:var(--font-display)] text-xs text-muted tabular-nums">{t('landing.rooms.weekend')} {formatRupiah(rt.weekend)}</span>
							</button>
						</li>
					{/each}
				</ul>
				<p class="mt-4 text-sm text-muted">{t('landing.rooms.note')}</p>
				<div class="mt-5 flex flex-wrap gap-3">
					<Button onclick={() => booking.show(ROOM_TYPES[sel].code)}>{t('landing.rooms.book', { name: rooms[sel]?.name ?? '' })}</Button>
				</div>
			</div>

			<div class="lg:col-span-5 lg:row-start-1">
				<div class="lg:sticky lg:top-24">
					<figure class="relative overflow-hidden rounded-[10px] border-[1.5px] border-line bg-surface p-1.5">
						<div class="aspect-[4/3] w-full overflow-hidden rounded-[6px] lg:aspect-[4/5]">
							{#key sel}
								<Photo name={roomPhotos[sel]} altKey={roomAlt[sel]} sizes="(min-width:1024px) 40vw, 92vw" pos={roomPos[sel]} />
							{/key}
						</div>
						<figcaption class="absolute right-3 bottom-3 left-3 rounded-[8px] bg-surface px-3 py-2 text-sm text-fg">
							<span class="font-[family-name:var(--font-display)] font-semibold">{rooms[sel]?.name}</span>
							<span class="text-muted"> · {rooms[sel]?.desc}</span>
						</figcaption>
					</figure>

					<div class="mt-4 rounded-[10px] bg-board p-5 text-board-fg">
						<h3 class="font-[family-name:var(--font-display)] text-base font-semibold">{t('landing.breakfast.title')}</h3>
						<p class="mt-1 text-sm text-board-fg/80">{dishes.join(' · ')}</p>
						<ul class="mt-3 grid grid-cols-1 gap-1.5">
							{#each BREAKFAST as b, i (b.key)}
								<li class="flex items-baseline gap-2 text-sm">
									<span>{breakfast[i]}</span>
									<span class="flex-1 translate-y-[-0.25em] border-b-2 border-dotted border-board-fg/40" aria-hidden="true"></span>
									<span class="font-[family-name:var(--font-display)] font-medium tabular-nums">{formatRupiah(b.price)}</span>
								</li>
							{/each}
						</ul>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- 4. Promo: kain berkibar -->
	<section id="promo" class="scroll-mt-20 border-y-2 border-dashed border-line py-14 lg:py-20" aria-labelledby="promo-title">
		<div class="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
			<div use:near class="paper relative aspect-[16/10] overflow-hidden rounded-[10px] border-[1.5px] border-dashed border-line bg-surface-2 lg:col-span-7">
				<div class="absolute inset-0">
				{#if flagNear}
					<ThreeCanvas load={() => import('$lib/three/scenes/flag.js')} label={t('landing.promo.visual')} class="size-full">
					{#snippet fallback()}
						<img src="{base}/photos/foto-04-800.webp" width="800" height="533" alt={t('landing.promo.visual')} class="photo m-auto h-full w-full object-cover" loading="lazy" decoding="async" />
					{/snippet}
				</ThreeCanvas>
					{:else}
						<img src="{base}/photos/foto-04-800.webp" width="800" height="533" alt={t('landing.promo.visual')} class="photo size-full object-cover" loading="lazy" decoding="async" />
					{/if}
				</div>
			</div>
			<div class="lg:col-span-5">
				<span class="plate">{t('landing.promo.plate')}</span>
				<h2 id="promo-title" class="mt-3 text-[clamp(1.8rem,3vw,2.5rem)] leading-tight font-semibold text-fg">{t('landing.promo.title')}</h2>
				<p class="mt-3 text-[1.0625rem] leading-relaxed text-muted">{t('landing.promo.text')}</p>
				<p class="mt-5 flex items-baseline gap-2">
					<span class="font-[family-name:var(--font-display)] text-3xl font-semibold text-fg tabular-nums"><span class="hi">{formatRupiah(1390000)}</span></span>
					<span class="text-sm text-muted">{t('landing.promo.unit')}</span>
				</p>
				<p class="mt-2 text-sm text-muted">{t('landing.promo.valid')}</p>
				<Button class="mt-5" size="lg" onclick={() => booking.show('kenanga')}>{t('landing.promo.cta')}</Button>
			</div>
		</div>
	</section>

	<!-- 5. Kenapa tamu kembali -->
	<section id="alasan" class="mx-auto max-w-[1280px] scroll-mt-20 px-4 py-14 sm:px-6 lg:py-20" aria-labelledby="why-title">
		<div class="max-w-2xl">
			<span class="plate">{t('landing.why.plate')}</span>
			<h2 id="why-title" class="mt-3 text-[clamp(1.8rem,3.2vw,2.7rem)] leading-tight font-semibold text-fg">{t('landing.why.title')}</h2>
		</div>
		<div class="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2">
			{#each whys as w, i (i)}
				<article class="flex flex-col overflow-hidden rounded-[10px] border-[1.5px] border-dashed border-line bg-surface">
					<div class="relative aspect-[16/9] shrink-0 overflow-hidden"><div class="absolute inset-0">
						<Photo name={whyPhotos[i]} altKey={whyAlt[i]} sizes="(min-width:1024px) 45vw, 92vw" pos={whyPos[i]} />
					</div></div>
					<div class="flex flex-col p-5 sm:p-6">
						<span class="plate self-start">{t('landing.no', { n: i + 1 })}</span>
						<h3 class="mt-3 text-xl font-semibold text-fg">{w.title}</h3>
						<p class="mt-2 leading-relaxed text-muted">{w.text}</p>
					</div>
				</article>
			{/each}
		</div>
	</section>

	<!-- 6. Ulasan bergulir -->
	<section id="ulasan" class="scroll-mt-20 border-y-2 border-dashed border-line py-14 lg:py-20" aria-labelledby="rev-title" onmouseenter={() => (paused = true)} onmouseleave={() => (paused = false)}>
		<div class="mx-auto grid max-w-[1280px] grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
			<div class="lg:col-span-5">
				<figure class="overflow-hidden rounded-[10px] border-[1.5px] border-line bg-surface p-1.5">
					<div class="aspect-[4/3] overflow-hidden rounded-[6px]">
						{#key rv}<Photo name={reviewPhotos[rv]} altKey="landing.alt.review" sizes="(min-width:1024px) 40vw, 92vw" pos="50% 50%" />{/key}
					</div>
				</figure>
			</div>
			<div class="flex flex-col justify-center lg:col-span-7">
				<h2 id="rev-title" class="plate self-start">{t('landing.reviews.plate')}</h2>
				<blockquote class="mt-5 -rotate-[0.6deg] rounded-[10px] bg-[var(--hi)] p-6 text-[var(--hi-fg)] sm:p-8" aria-live="off">
					{#key rv}
						<p class="text-[clamp(1.3rem,2.4vw,1.9rem)] leading-snug">“{reviews[rv]?.quote}”</p>
						<footer class="mt-5 font-[family-name:var(--font-display)] text-sm">
							<span class="font-semibold">{reviews[rv]?.name}</span>
							<span class="opacity-90"> · {reviews[rv]?.stay}</span>
						</footer>
					{/key}
				</blockquote>
				<div class="mt-5 flex items-center gap-3">
					<button type="button" class="grid size-11 place-items-center rounded-[10px] border-[1.5px] border-line bg-surface text-fg hover:bg-surface-2" aria-label={t('landing.reviews.prev')} onclick={() => go(-1)}><ChevronLeft class="size-5" aria-hidden="true" /></button>
					<button type="button" class="grid size-11 place-items-center rounded-[10px] border-[1.5px] border-line bg-surface text-fg hover:bg-surface-2" aria-label={t('landing.reviews.next')} onclick={() => go(1)}><ChevronRight class="size-5" aria-hidden="true" /></button>
					<ol class="ml-2 flex gap-2" aria-label={t('landing.reviews.plate')}>
						{#each reviews as r, i (i)}
							<li>
								<button type="button" class="grid size-6 place-items-center" aria-label={r.name} aria-current={rv === i ? 'true' : undefined} onclick={() => (rv = i)}>
									<span class="block h-2 rounded-full transition-all {rv === i ? 'w-6 bg-primary' : 'w-2 bg-line'}"></span>
								</button>
							</li>
						{/each}
					</ol>
				</div>
			</div>
		</div>
	</section>

	<!-- 7. Lokasi + jam buka -->
	<section id="lokasi" class="mx-auto max-w-[1280px] scroll-mt-20 px-4 py-14 sm:px-6 lg:py-20" aria-labelledby="loc-title">
		<div class="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
			<div class="lg:col-span-7">
				<span class="plate">{t('landing.location.plate')}</span>
				<h2 id="loc-title" class="mt-3 text-[clamp(1.8rem,3.2vw,2.7rem)] leading-tight font-semibold text-fg">{t('landing.location.title')}</h2>
				<div class="mt-6 overflow-hidden rounded-[10px] border-[1.5px] border-line"><StayMap /></div>
				<p class="mt-3 text-sm text-muted">{t('landing.location.distances')}</p>
			</div>
			<div class="lg:col-span-5">
				<address class="flex gap-3 not-italic">
					<MapPin class="mt-1 size-5 shrink-0 text-primary" aria-hidden="true" />
					<span class="text-[1.0625rem] leading-relaxed text-fg">{t('landing.location.address')}</span>
				</address>
				<dl class="mt-6 rounded-[10px] border-[1.5px] border-dashed border-line bg-surface p-5">
					{#each hours as h, i (i)}
						<div class="flex items-baseline gap-2 py-1.5 {i ? 'border-t-2 border-dashed border-line' : ''}">
							<dt class="text-fg">{h.label}</dt>
							<dd class="ml-auto font-[family-name:var(--font-display)] font-medium text-fg tabular-nums">{h.value}</dd>
						</div>
					{/each}
				</dl>
				<div class="mt-5 flex flex-wrap gap-3">
					<Button onclick={() => booking.show()}><MessageCircle class="size-4" aria-hidden="true" />{t('landing.location.wa')}</Button>
					<Button variant="outline" onclick={() => booking.show()}><Phone class="size-4" aria-hidden="true" />{t('landing.location.call')}</Button>
				</div>
				<p class="mt-3 font-[family-name:var(--font-display)] text-sm text-muted tabular-nums">{t('landing.location.phones')}</p>
			</div>
		</div>
	</section>

	<!-- 8. FAQ -->
	<section id="faq" class="scroll-mt-20 border-t-2 border-dashed border-line py-14 lg:py-20" aria-labelledby="faq-title">
		<div class="mx-auto grid max-w-[1280px] grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
			<div class="lg:col-span-4">
				<span class="plate">{t('landing.faq.plate')}</span>
				<h2 id="faq-title" class="mt-3 text-[clamp(1.7rem,2.8vw,2.3rem)] leading-tight font-semibold text-fg">{t('landing.faq.title')}</h2>
				<p class="mt-3 text-muted">{t('landing.faq.more')}</p>
			</div>
			<div class="lg:col-span-8">
				{#each faqs as f, i (i)}
					<details class="group border-b-2 border-dashed border-line py-1 first:border-t-2">
						<summary class="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 font-[family-name:var(--font-display)] text-base font-medium text-fg [&::-webkit-details-marker]:hidden">
							{f.q}
							<ChevronDown class="size-5 shrink-0 text-muted transition group-open:rotate-180" aria-hidden="true" />
						</summary>
						<p class="pb-4 leading-relaxed text-muted">{f.a}</p>
					</details>
				{/each}
			</div>
		</div>
	</section>
</main>

<footer class="border-t-2 border-dashed border-line bg-surface">
	<div class="mx-auto grid max-w-[1280px] grid-cols-1 gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
		<div>
			<Logo />
			<p class="mt-3 max-w-xs text-sm leading-relaxed text-muted">{t('landing.footer.tagline')}</p>
		</div>
		<div>
			<h2 class="font-[family-name:var(--font-display)] text-sm font-semibold text-fg">{t('landing.footer.addressTitle')}</h2>
			<p class="mt-2 text-sm leading-relaxed text-muted">{t('landing.location.address')}</p>
		</div>
		<div>
			<h2 class="font-[family-name:var(--font-display)] text-sm font-semibold text-fg">{t('landing.footer.contactTitle')}</h2>
			<p class="mt-2 text-sm leading-relaxed text-muted tabular-nums">{t('landing.location.phones')}</p>
			<p class="text-sm text-muted" data-i18n-ignore>halo@hotelkemuning.example</p>
			<p class="mt-1 text-sm text-muted">{t('landing.footer.social')}</p>
		</div>
		<div>
			<h2 class="font-[family-name:var(--font-display)] text-sm font-semibold text-fg">{t('landing.footer.hoursTitle')}</h2>
			<p class="mt-2 text-sm leading-relaxed text-muted">{t('landing.footer.hours')}</p>
			<a href={link('/login')} class="mt-3 inline-flex min-h-10 items-center text-sm font-medium text-primary underline underline-offset-4">{t('landing.footer.staff')}</a>
		</div>
	</div>
	<div class="border-t-2 border-dashed border-line">
		<p class="mx-auto flex max-w-[1280px] flex-wrap justify-between gap-2 px-4 py-4 text-xs text-muted sm:px-6">
			<span>{t('landing.footer.copy')}</span>
			<span>{t('landing.footer.credit')} <a href="https://sumberdev.com" class="underline underline-offset-4 hover:text-fg" data-i18n-ignore>SumberDev</a></span>
		</p>
	</div>
</footer>

<BookingModal />
