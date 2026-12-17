<script>
	import Mail from '@lucide/svelte/icons/mail';
	import MailCheck from '@lucide/svelte/icons/mail-check';
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import Button from '$lib/components/Button.svelte';
	import Input from '$lib/components/Input.svelte';
	import { t } from '$lib/i18n/index.svelte.js';
	import { link } from '$lib/utils/paths.js';

	let email = $state('');
	let sent = $state(false);
	let loading = $state(false);
	let error = $state('');

	/** @param {SubmitEvent} e */
	async function submit(e) {
		e.preventDefault();
		error = /^\S+@\S+\.\S+$/.test(email) ? '' : t('validation.email');
		if (error) return;
		loading = true;
		await new Promise((r) => setTimeout(r, 600));
		loading = false;
		sent = true;
	}
</script>

<svelte:head><title>{t('auth.forgot.title')} · {t('brand.name')}</title></svelte:head>

{#if sent}
	<div class="text-center">
		<span class="mx-auto grid size-14 place-items-center rounded-[10px] bg-primary-soft text-primary-soft-fg">
			<MailCheck class="size-7" aria-hidden="true" />
		</span>
		<h1 class="mt-6 text-2xl font-semibold tracking-tight text-fg">{t('auth.forgot.sentTitle')}</h1>
		<p class="mt-2 text-sm text-muted">{t('auth.forgot.sentText', { email })}</p>
		<Button href={link('/login')} variant="outline" block class="mt-8">{t('auth.forgot.back')}</Button>
	</div>
{:else}
	<h1 class="text-2xl font-semibold tracking-tight text-fg">{t('auth.forgot.title')}</h1>
	<p class="mt-2 text-sm text-muted">{t('auth.forgot.subtitle')}</p>
	<form class="mt-8 grid grid-cols-1 gap-4" onsubmit={submit} novalidate>
		<Input label={t('form.email')} type="email" icon={Mail} bind:value={email} autocomplete="email" required {error} />
		<Button type="submit" size="lg" block {loading}>{t('auth.forgot.submit')}</Button>
	</form>
	<a href={link('/login')} class="mt-8 inline-flex min-h-8 items-center justify-center gap-1.5 text-sm font-medium text-muted hover:text-fg">
		<ArrowLeft class="size-4" aria-hidden="true" />
		{t('auth.forgot.back')}
	</a>
{/if}
