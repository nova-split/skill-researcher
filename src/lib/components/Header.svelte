<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { signOut } from '$lib/backend/auth';
	import { session } from '$lib/stores/auth.store';
	import { dirty, errorMessage } from '$lib/stores/workspace.store';
	import { T } from '$lib/UI/theme.svelte';

	function leave() {
		if (!$dirty || confirm('Discard unsaved changes?')) signOut();
	}

	const tab = (active: boolean) => `rounded-lg px-3 py-0.5 ${active ? T.selected : T.hover}`;
</script>

<header class="flex items-center justify-between border-b px-4 py-2 {T.line}">
	<div class="flex items-center gap-4 text-sm">
		<h1 class="font-semibold">Skill Researcher</h1>
		<nav class="flex gap-1" aria-label="Pages">
			<a class={tab(page.route.id === '/')} href={resolve('/')}>Skills</a>
			<a class={tab(page.route.id === '/tasks')} href={resolve('/tasks')}>Tasks</a>
		</nav>
	</div>
	<div class="flex items-center gap-4 text-sm {T.muted}">
		<span>{$session?.userName}</span>
		<button class="rounded-lg px-3 py-0.5 {T.outline}" onclick={leave}>Sign out</button>
	</div>
</header>
{#if $errorMessage}
	<p class="px-4 py-1.5 text-sm {T.danger}" role="alert">{$errorMessage}</p>
{/if}
