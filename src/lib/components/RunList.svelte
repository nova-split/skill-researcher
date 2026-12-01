<script lang="ts">
	import { onMount } from 'svelte';
	import { isPending, refreshRuns } from '$lib/backend/workspace';
	import { runs, taskDraft } from '$lib/stores/workspace.store';
	import { T } from '$lib/UI/theme.svelte';

	const waiting = $derived($runs.some(isPending));

	// A timer is an imperative resource: poll only while something is unfinished.
	onMount(() => {
		const timer = setInterval(() => {
			if (waiting) refreshRuns();
		}, 5000);
		return () => clearInterval(timer);
	});
</script>

<div class="min-h-0 flex-1 space-y-3 overflow-auto p-3" aria-label="Runs">
	{#each $runs as run (run.id)}
		<article class="rounded-xl p-3 text-sm {T.panel}">
			<div class="flex items-center justify-between gap-2 text-xs {T.faint}">
				<span>
					#{run.id} · {run.status}
					{run.createdMs ? `· ${new Date(run.createdMs).toLocaleString()}` : ''}
				</span>
				<button class="rounded px-1.5 {T.hover}" onclick={() => taskDraft.set(run.prompt)}>
					Reuse
				</button>
			</div>
			<p class="mt-1 font-semibold whitespace-pre-wrap">{run.prompt}</p>
			<!-- Model output is untrusted: rendered as text only. -->
			<p class="mt-2 whitespace-pre-wrap {T.body}">{run.error || run.output}</p>
		</article>
	{:else}
		<p class="text-sm {T.faint}">No runs yet.</p>
	{/each}
</div>
