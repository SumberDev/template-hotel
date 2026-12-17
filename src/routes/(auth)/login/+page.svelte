<script>
	import { goto } from '$app/navigation';
	import Mail from '@lucide/svelte/icons/mail';
	import Lock from '@lucide/svelte/icons/lock';
	import Button from '$lib/components/Button.svelte';
	import Input from '$lib/components/Input.svelte';
	import Checkbox from '$lib/components/Checkbox.svelte';
	import { toast } from '$lib/stores/toast.svelte.js';
	import { t } from '$lib/i18n/index.svelte.js';
	import { link } from '$lib/utils/paths.js';

	let email = $state('rina@hotelkemuning.example');
	let password = $state('rahasia123');
	let remember = $state(true);
	let loading = $state(false);
	let errors = $state(/** @type {Record<string, string>} */ ({}));

	/** @param {SubmitEvent} e */
	async function submit(e) {
		e.preventDefault();
		errors = {};
		if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = t('validation.email');
		if (password.length < 6) errors.password = t('validation.minPassword', { min: 6 });
		if (Object.keys(errors).length) return;
		loading = true;
		await new Promise((r) => setTimeout(r, 600));
		loading = false;
		toast.success(t('auth.login.success'));
		goto(link('/dashboard'));
	}
</script>

<svelte:head><title>{t('auth.login.title')} · {t('brand.name')}</title></svelte:head>

<h1 class="text-2xl font-semibold tracking-tight text-fg">{t('auth.login.title')}</h1>
<p class="mt-2 text-sm text-muted">{t('auth.login.subtitle')}</p>

<form class="mt-8 grid grid-cols-1 gap-4" onsubmit={submit} novalidate>
	<Input label={t('form.email')} type="email" icon={Mail} bind:value={email} autocomplete="email" required error={errors.email} />
	<Input label={t('form.password')} type="password" icon={Lock} bind:value={password} autocomplete="current-password" required error={errors.password} />
	<div class="flex items-center justify-between gap-3">
		<Checkbox bind:checked={remember} label={t('auth.login.remember')} />
		<a href={link('/forgot-password')} class="inline-flex min-h-8 items-center text-sm font-medium text-primary hover:underline">{t('auth.login.forgot')}</a>
	</div>
	<Button type="submit" size="lg" block {loading}>{t('auth.login.submit')}</Button>
</form>

<p class="mt-8 text-center text-sm text-muted">
	{t('auth.login.noAccount')}
	<a href={link('/register')} class="font-semibold text-primary hover:underline">{t('auth.login.register')}</a>
</p>
