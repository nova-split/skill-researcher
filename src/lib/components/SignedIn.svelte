<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { loadWorkspace } from '$lib/backend/workspace';
	import Header from '$lib/components/Header.svelte';
	import { session } from '$lib/stores/auth.store';

	let { children }: { children: Snippet } = $props();

	onMount(() => {
		loadWorkspace();
	});

	// Navigation is an imperative browser effect; this only hides UI, the
	// backend enforces access.
	$effect(() => {
		if (!$session) goto(resolve('/login'), { replaceState: true });
	});
</script>

{#if $session}
	<div class="flex h-screen flex-col">
		<Header />
		{@render children()}
	</div>
{/if}
