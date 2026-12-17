<script>
	/** Peta ilustrasi sekitar hotel (SVG buatan sendiri, bukan peta nyata). */
	import { t } from '$lib/i18n/index.svelte.js';
</script>

<svg viewBox="0 0 640 420" class="h-auto w-full" role="img" aria-label={t('landing.map.alt')}>
	<rect width="640" height="420" fill="var(--surface-2)" />
	<g stroke="var(--line)" stroke-width="1.2" opacity="0.9">
		{#each Array(16) as _, i (i)}
			<path d="M{i * 44} 0V420" />
		{/each}
		{#each Array(10) as _, i (i)}
			<path d="M0 {i * 44}H640" />
		{/each}
	</g>
	<path d="M-10 330C120 300 190 360 330 330S520 270 650 300" stroke="var(--c5)" stroke-width="26" fill="none" opacity="0.28" stroke-linecap="round" />
	<g fill="none" stroke="var(--surface)" stroke-width="16" stroke-linecap="round">
		<path d="M40 90H610" />
		<path d="M250 20V400" />
		<path d="M60 230L580 160" />
	</g>
	<g fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="7 7" stroke-linecap="round" opacity="0.8">
		<path d="M40 90H610" />
		<path d="M250 20V400" />
		<path d="M60 230L580 160" />
	</g>
	<g class="fill-muted" font-size="12" font-family="var(--font-display)">
		<text x="440" y="82">{t('landing.map.road1')}</text>
		<text x="262" y="300" transform="rotate(-90 262 300)">{t('landing.map.road2')}</text>
		<text x="70" y="352" opacity="0.9">{t('landing.map.river')}</text>
	</g>
	<g>
		<rect x="454" y="200" width="46" height="30" rx="6" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="2" />
		<text x="477" y="249" text-anchor="middle" font-size="11" class="fill-fg" font-family="var(--font-display)">{t('landing.map.kraton')}</text>
		<rect x="70" y="110" width="52" height="30" rx="6" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="2" />
		<text x="96" y="158" text-anchor="middle" font-size="11" class="fill-fg" font-family="var(--font-display)">{t('landing.map.station')}</text>
		<rect x="400" y="22" width="52" height="30" rx="6" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="2" />
		<text x="426" y="70" text-anchor="middle" font-size="11" class="fill-fg" font-family="var(--font-display)">{t('landing.map.malioboro')}</text>
	</g>
	<g transform="translate(250 90)">
		<circle r="30" fill="var(--accent)" opacity="0.35" />
		<path d="M0 -26c-12 0-20 9-20 19 0 14 20 32 20 32s20-18 20-32c0-10-8-19-20-19Z" fill="var(--primary)" stroke="var(--surface)" stroke-width="3" />
		<rect x="-7" y="-20" width="14" height="18" rx="3" fill="var(--primary-fg)" />
		<circle cx="0" cy="-14" r="2.4" fill="var(--primary)" />
	</g>
	<g>
		<rect x="270" y="128" width="130" height="26" rx="6" fill="var(--surface)" stroke="var(--line)" stroke-width="1.5" />
		<text x="335" y="145" text-anchor="middle" font-size="12.5" font-weight="600" class="fill-fg" font-family="var(--font-display)">{t('brand.name')}</text>
	</g>
</svg>
