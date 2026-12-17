<script>
	import { goto } from '$app/navigation';
	import User from '@lucide/svelte/icons/user';
	import Building from '@lucide/svelte/icons/bed-double';
	import Mail from '@lucide/svelte/icons/mail';
	import Lock from '@lucide/svelte/icons/lock';
	import Button from '$lib/components/Button.svelte';
	import Input from '$lib/components/Input.svelte';
	import Checkbox from '$lib/components/Checkbox.svelte';
	import { toast } from '$lib/stores/toast.svelte.js';
	import { t } from '$lib/i18n/index.svelte.js';
	import { link } from '$lib/utils/paths.js';

	let form = $state({ name: '', business: '', email: '', password: '' });
	let agree = $state(false);
	let loading = $state(false);
	let errors = $state(/** @type {Record<string, string>} */ ({}));

	/** @param {SubmitEvent} e */
	async function submit(e) {
		e.preventDefault();
		errors = {};
		if (form.name.trim().length < 3) errors.name = t('validation.required');
		if (form.business.trim().length < 2) errors.business = t('validation.required');
		if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.email = t('validation.email');
		if (form.password.length < 8) errors.password = t('validation.minPassword', { min: 8 });
		if (!agree) errors.agree = t('validation.agree');
		if (Object.keys(errors).length) return;
		loading = true;
		await new Promise((r) => setTimeout(r, 700));
		loading = false;
		toast.success(t('auth.register.success'));
		goto(link('/dashboard'));
	}
</script>

<svelte:head><title>{t('auth.register.title')} · {t('brand.name')}</title></svelte:head>

<h1 class="text-2xl font-semibold tracking-tight text-fg">{t('auth.register.title')}</h1>
<p class="mt-2 text-sm text-muted">{t('auth.register.subtitle')}</p>

<form class="mt-8 grid grid-cols-1 gap-4" onsubmit={submit} novalidate>
	<Input label={t('form.fullName')} icon={User} bind:value={form.name} autocomplete="name" required error={errors.name} />
	<Input label={t('form.businessName')} icon={Building} bind:value={form.business} autocomplete="organization" required error={errors.business} />
	<Input label={t('form.email')} type="email" icon={Mail} bind:value={form.email} autocomplete="email" required error={errors.email} />
	<Input
		label={t('form.password')}
		type="password"
		icon={Lock}
		bind:value={form.password}
		autocomplete="new-password"
		required
		hint={t('auth.register.passwordHint')}
		error={errors.password}
	/>
	<div>
		<Checkbox bind:checked={agree} label={t('auth.register.agree')} />
		{#if errors.agree}<p class="mt-1 text-xs text-[var(--bad)]">{errors.agree}</p>{/if}
	</div>
	<Button type="submit" size="lg" block {loading}>{t('auth.register.submit')}</Button>
</form>

<p class="mt-8 text-center text-sm text-muted">
	{t('auth.register.haveAccount')}
	<a href={link('/login')} class="font-semibold text-primary hover:underline">{t('auth.register.login')}</a>
</p>
