<script lang="ts">
	import { enqueueTask } from '$lib/backend/workspace';
	import { dirty, loading, queueing, taskDraft } from '$lib/stores/workspace.store';
	import { T } from '$lib/UI/theme.svelte';

	let { tall = false }: { tall?: boolean } = $props();

	// The runner reads saved files, so unsaved text would silently be left out.
	const blocked = $derived($dirty ? 'Save the open file before running.' : '');
</script>

<form
	class={tall ? 'flex min-h-0 flex-1 flex-col' : ''}
	onsubmit={(event) => {
		event.preventDefault();
		enqueueTask();
	}}
>
	<textarea
		class="w-full resize-none rounded-xl p-3 text-sm {T.field} {tall ? 'min-h-0 flex-1' : 'h-28'}"
		placeholder="Describe the task to run…"
		aria-label="Task"
		bind:value={$taskDraft}
	></textarea>
	<div class="mt-2 flex items-center justify-between gap-3">
		<span class="text-xs {T.faint}">{blocked}</span>
		<button
			class="rounded-lg px-4 py-1 text-sm font-semibold {T.accent}"
			disabled={$queueing || $loading || !!blocked || !$taskDraft.trim()}
		>
			{$queueing ? 'Queueing…' : 'Run'}
		</button>
	</div>
</form>
