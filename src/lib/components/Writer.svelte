<script lang="ts">
	import { runs } from '$lib/stores/workspace.store';
	import { T } from '$lib/UI/theme.svelte';

	let promptText = $state('');
</script>

<aside class="flex min-h-0 flex-col border-l {T.line}" aria-label="AI writer">
	<div class="border-b px-3 py-1.5 {T.line}">
		<span class="text-xs font-semibold tracking-wide uppercase {T.muted}">AI writer</span>
	</div>
	<div class="min-h-0 flex-1 space-y-3 overflow-auto p-3">
		{#each $runs as run (run.id)}
			<article class="rounded-xl p-3 text-sm {T.panel}">
				<p class="text-xs {T.faint}">#{run.id} · {run.status}</p>
				<p class="mt-1 font-semibold whitespace-pre-wrap">{run.prompt}</p>
				<!-- Model output is untrusted: rendered as text only. -->
				<p class="mt-2 whitespace-pre-wrap {T.body}">{run.error || run.output}</p>
			</article>
		{:else}
			<p class="text-sm {T.faint}">No runs yet.</p>
		{/each}
	</div>
	<div class="border-t p-3 {T.line}">
		<textarea
			class="h-28 w-full resize-none rounded-xl p-3 text-sm {T.field}"
			placeholder="Write a prompt…"
			aria-label="Prompt"
			bind:value={promptText}
		></textarea>
		<div class="mt-2 flex items-center justify-between">
			<span class="text-xs {T.faint}">Running is not enabled yet.</span>
			<button class="rounded-lg px-4 py-1 text-sm font-semibold {T.accent}" disabled>Run</button>
		</div>
	</div>
</aside>
