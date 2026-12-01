<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { signOut } from '$lib/backend/auth';
	import { loadWorkspace } from '$lib/backend/workspace';
	import Editor from '$lib/components/Editor.svelte';
	import Explorer from '$lib/components/Explorer.svelte';
	import Writer from '$lib/components/Writer.svelte';
	import { session } from '$lib/stores/auth.store';
	import { dirty, errorMessage } from '$lib/stores/workspace.store';
	import { T } from '$lib/UI/theme.svelte';

	onMount(() => {
		if ($session) loadWorkspace();
	});

	// Navigation is an imperative browser effect; this only hides UI, the
	// backend enforces access.
	$effect(() => {
		if (!$session) goto(resolve('/login'), { replaceState: true });
	});

	function leave() {
		if (!$dirty || confirm('Discard unsaved changes?')) signOut();
	}
</script>

<svelte:head>
	<title>Skill Researcher</title>
</svelte:head>

{#if $session}
	<div class="flex h-screen flex-col">
		<header class="flex items-center justify-between border-b px-4 py-2 {T.line}">
			<h1 class="text-sm font-semibold">Skill Researcher</h1>
			<div class="flex items-center gap-4 text-sm {T.muted}">
				<span>{$session.userName}</span>
				<button class="rounded-lg px-3 py-0.5 {T.outline}" onclick={leave}>Sign out</button>
			</div>
		</header>
		{#if $errorMessage}
			<p class="px-4 py-1.5 text-sm {T.danger}" role="alert">{$errorMessage}</p>
		{/if}
		<main
			class="grid min-h-0 flex-1 grid-cols-[260px_minmax(0,1fr)_380px] grid-rows-[minmax(0,1fr)]"
		>
			<Explorer />
			<Editor />
			<Writer />
		</main>
	</div>
{/if}
