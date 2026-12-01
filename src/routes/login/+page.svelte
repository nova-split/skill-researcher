<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { loginForm, resetLoginForm, submitLogin } from '$lib/auth/login.svelte';
	import { session } from '$lib/stores/auth.store';
	import { T } from '$lib/UI/theme.svelte';

	const canSubmit = $derived(
		!!loginForm.userName.trim() && !!loginForm.password && !loginForm.pending
	);
	const field = `rounded-2xl px-4 py-3 text-base ${T.field}`;
	const label = `text-xs font-semibold tracking-wide uppercase ${T.muted}`;

	onMount(() => {
		resetLoginForm();
		if ($session) goto(resolve('/'));
	});

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (await submitLogin()) await goto(resolve('/'));
	}
</script>

<svelte:head>
	<title>Skill Researcher — sign in</title>
</svelte:head>

<main class="flex min-h-screen items-center justify-center px-5 py-10">
	<div class="w-full max-w-sm">
		<div class="mb-7 text-center">
			<p class="text-xs font-semibold tracking-[0.28em] uppercase {T.muted}">skill researcher</p>
			<h1 class="mt-2 text-3xl font-semibold {T.heading}">Welcome back</h1>
			<p class="mt-2 text-sm {T.muted}">Sign in to compare your prompts and skills.</p>
		</div>

		<form class="flex flex-col gap-3 rounded-3xl p-6 {T.panel}" onsubmit={submit}>
			<label class={label} for="user-name">User name</label>
			<input
				id="user-name"
				type="text"
				autocomplete="username"
				autocapitalize="none"
				bind:value={loginForm.userName}
				disabled={loginForm.pending}
				class={field}
			/>

			<label class={label} for="password">Password</label>
			<input
				id="password"
				type="password"
				autocomplete="current-password"
				bind:value={loginForm.password}
				disabled={loginForm.pending}
				class={field}
			/>

			{#if loginForm.error}
				<p class="rounded-xl px-3 py-2 text-xs {T.danger}" role="alert">{loginForm.error}</p>
			{/if}

			<button
				type="submit"
				disabled={!canSubmit}
				class="mt-1 rounded-2xl px-4 py-3 font-semibold {T.accent}"
			>
				{loginForm.pending ? 'Signing in…' : 'Sign in'}
			</button>
		</form>
	</div>
</main>
