<script lang="ts">
	import Editor from '$lib/components/Editor.svelte';
	import Explorer from '$lib/components/Explorer.svelte';
	import SignedIn from '$lib/components/SignedIn.svelte';
	import Writer from '$lib/components/Writer.svelte';
</script>

<svelte:head>
	<title>Skill Researcher</title>
</svelte:head>

<SignedIn>
	<main class="grid min-h-0 flex-1 grid-cols-[260px_minmax(0,1fr)_380px] grid-rows-[minmax(0,1fr)]">
		<Explorer />
		<Editor />
		<Writer />
	</main>
</SignedIn>
