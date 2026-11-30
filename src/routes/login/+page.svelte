<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { session, signIn } from '$lib/auth';

	let userName = $state('');
	let password = $state('');
	let error = $state('');
	let pending = $state(false);

	const canSubmit = $derived(!!userName.trim() && !!password && !pending);
	const field =
		'rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-base text-slate-100';
	const label = 'text-xs font-semibold tracking-wide text-slate-400 uppercase';

	onMount(() => {
		if ($session) goto(resolve('/'));
	});

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (!canSubmit) return;
		pending = true;
		error = '';
		try {
			await signIn(userName.trim(), password);
			await goto(resolve('/'));
		} catch (cause) {
			error = cause instanceof Error ? cause.message : 'Sign in failed.';
		} finally {
			pending = false;
		}
	}
</script>

<svelte:head>
	<title>Skill Researcher — sign in</title>
</svelte:head>

<main class="flex min-h-screen items-center justify-center px-5 py-10">
	<div class="w-full max-w-sm">
		<div class="mb-7 text-center">
			<p class="text-xs font-semibold tracking-[0.28em] text-slate-400 uppercase">
				skill researcher
			</p>
			<h1 class="mt-2 text-3xl font-semibold text-slate-50">Welcome back</h1>
			<p class="mt-2 text-sm text-slate-400">Sign in to compare your prompts and skills.</p>
		</div>

		<form class="flex flex-col gap-3 rounded-3xl border border-white/10 bg-white/5 p-6" onsubmit={submit}>
			<label class={label} for="user-name">User name</label>
			<input
				id="user-name"
				type="text"
				autocomplete="username"
				autocapitalize="none"
				bind:value={userName}
				disabled={pending}
				class={field}
			/>

			<label class={label} for="password">Password</label>
			<input
				id="password"
				type="password"
				autocomplete="current-password"
				bind:value={password}
				disabled={pending}
				class={field}
			/>

			{#if error}
				<p class="rounded-xl border border-rose-400/30 bg-rose-500/15 px-3 py-2 text-xs text-rose-200" role="alert">
					{error}
				</p>
			{/if}

			<button
				type="submit"
				disabled={!canSubmit}
				class="mt-1 rounded-2xl bg-indigo-500 px-4 py-3 font-semibold text-white hover:bg-indigo-400"
			>
				{pending ? 'Signing in…' : 'Sign in'}
			</button>
		</form>
	</div>
</main>
