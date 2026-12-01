<script lang="ts">
	import RunList from '$lib/components/RunList.svelte';
	import SignedIn from '$lib/components/SignedIn.svelte';
	import TaskForm from '$lib/components/TaskForm.svelte';
	import { T } from '$lib/UI/theme.svelte';
</script>

<svelte:head>
	<title>Skill Researcher — tasks</title>
</svelte:head>

<SignedIn>
	<main class="grid min-h-0 flex-1 grid-cols-2 grid-rows-[minmax(0,1fr)]">
		<section class="flex min-h-0 flex-col p-4" aria-label="New task">
			<h2 class="mb-2 text-xs font-semibold tracking-wide uppercase {T.muted}">New task</h2>
			<TaskForm tall />
		</section>
		<section class="flex min-h-0 flex-col border-l {T.line}" aria-label="Queue">
			<h2 class="border-b px-3 py-1.5 text-xs font-semibold uppercase {T.line} {T.muted}">
				Queue and results
			</h2>
			<RunList />
		</section>
	</main>
</SignedIn>
