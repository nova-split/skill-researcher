<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { session, signOut } from '$lib/auth';

	// Navigation is an imperative browser effect; this only hides UI, the
	// backend enforces access.
	$effect(() => {
		if (!$session) goto(resolve('/login'), { replaceState: true });
	});
</script>

<svelte:head>
	<title>Skill Researcher</title>
</svelte:head>

{#if $session}
	<main class="mx-auto max-w-5xl px-6 py-8">
		<header class="flex items-center justify-between border-b border-white/10 pb-4">
			<h1 class="text-xl font-semibold">Skill Researcher</h1>
			<div class="flex items-center gap-4 text-sm text-slate-400">
				<span>{$session.userName}</span>
				<button class="rounded-xl border border-white/15 px-3 py-1.5" onclick={signOut}>
					Sign out
				</button>
			</div>
		</header>
		<p class="mt-8 text-slate-400">You are signed in. Experiments are coming next.</p>
	</main>
{/if}
