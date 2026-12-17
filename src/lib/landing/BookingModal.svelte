<script>
	/** Modal pemesanan kamar (demo): validasi sisi klien + toast. */
	import Modal from '$lib/components/Modal.svelte';
	import Button from '$lib/components/Button.svelte';
	import Input from '$lib/components/Input.svelte';
	import Select from '$lib/components/Select.svelte';
	import Textarea from '$lib/components/Textarea.svelte';
	import { booking } from '$lib/stores/booking.svelte.js';
	import { toast } from '$lib/stores/toast.svelte.js';
	import { t, tm } from '$lib/i18n/index.svelte.js';
	import { ROOM_TYPES } from '$lib/data/hotel.js';
	import { formatRupiah } from '$lib/utils/format.js';

	let name = $state('');
	let phone = $state('');
	let inDate = $state('');
	let outDate = $state('');
	let pax = $state('2');
	let notes = $state('');
	let room = $state('kenanga');
	let loading = $state(false);
	let errors = $state(/** @type {Record<string, string>} */ ({}));

	const names = $derived(tm('landing.rooms.items'));
	const roomOptions = $derived(ROOM_TYPES.map((r, i) => ({ value: r.code, label: `${names[i]?.name ?? r.code} · ${formatRupiah(r.weekday)}` })));
	const paxOptions = [1, 2, 3, 4].map((n) => ({ value: String(n), label: String(n) }));

	$effect(() => {
		if (booking.open) room = booking.room;
	});

	async function submit() {
		errors = {};
		if (name.trim().length < 3) errors.name = t('validation.required');
		if (!/^08\d{8,11}$/.test(phone.replace(/[\s-]/g, ''))) errors.phone = t('validation.phone');
		if (!inDate) errors.inDate = t('validation.required');
		if (!outDate) errors.outDate = t('validation.required');
		else if (inDate && outDate <= inDate) errors.outDate = t('validation.dateOrder');
		if (Object.keys(errors).length) return;
		loading = true;
		await new Promise((r) => setTimeout(r, 700));
		loading = false;
		booking.open = false;
		toast.success(t('booking.success', { name: name.trim().split(' ')[0] }));
		name = phone = inDate = outDate = notes = '';
	}
</script>

<Modal bind:open={booking.open} title={t('booking.title')} description={t('booking.hint')}>
	<form id="booking-form" class="grid grid-cols-1 gap-4" onsubmit={(e) => { e.preventDefault(); submit(); }} novalidate>
		<Input label={t('booking.name')} bind:value={name} autocomplete="name" required error={errors.name} />
		<Input label={t('booking.phone')} type="tel" bind:value={phone} autocomplete="tel" placeholder="0812-5550-0132" required error={errors.phone} />
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<Input label={t('booking.checkIn')} type="date" bind:value={inDate} required error={errors.inDate} />
			<Input label={t('booking.checkOut')} type="date" bind:value={outDate} required error={errors.outDate} />
		</div>
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_6rem]">
			<Select label={t('booking.room')} bind:value={room} options={roomOptions} />
			<Select label={t('booking.pax')} bind:value={pax} options={paxOptions} />
		</div>
		<Textarea label={t('booking.notes')} bind:value={notes} rows={2} placeholder={t('booking.notesPh')} />
	</form>
	{#snippet footer()}
		<Button variant="ghost" onclick={() => (booking.open = false)}>{t('action.cancel')}</Button>
		<Button type="submit" form="booking-form" {loading}>{t('booking.submit')}</Button>
	{/snippet}
</Modal>
