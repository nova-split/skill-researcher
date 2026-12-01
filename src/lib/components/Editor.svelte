<script lang="ts">
	import { editDraft, saveOpenFile } from '$lib/backend/workspace';
	import { busy, dirty, openFile } from '$lib/stores/workspace.store';
	import { T } from '$lib/UI/theme.svelte';

	async function save() {
		if (
			(await saveOpenFile()) === 'conflict' &&
			confirm('This file was changed elsewhere. Overwrite with your version?')
		) {
			await saveOpenFile(true);
		}
	}

	function shortcut(event: KeyboardEvent) {
		if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
			event.preventDefault();
			save();
		}
	}
</script>

<svelte:window
	onkeydown={shortcut}
	onbeforeunload={(event) => {
		if ($dirty) event.preventDefault();
	}}
/>

<section class="flex min-h-0 min-w-0 flex-col" aria-label="Editor">
	<div class="flex items-center justify-between gap-3 border-b px-3 py-1.5 {T.line}">
		<span class="truncate font-mono text-sm {T.body}">
			{$openFile?.file.path ?? 'No file open'}{$dirty ? ' ●' : ''}
		</span>
		<button
			class="rounded-lg px-3 py-0.5 text-sm font-semibold {T.accent}"
			onclick={save}
			disabled={$busy || !$dirty}
		>
			Save
		</button>
	</div>
	{#if !$openFile}
		<p class="m-auto text-sm {T.faint}">{$busy ? 'Loading…' : 'Select a file on the left.'}</p>
	{:else if $openFile.binary}
		<p class="m-auto text-sm {T.faint}">This is a binary file and cannot be edited here.</p>
	{:else}
		<textarea
			class="min-h-0 flex-1 resize-none p-4 font-mono text-sm leading-6 outline-none {T.editor}"
			aria-label="File content"
			spellcheck="false"
			readonly={$busy}
			value={$openFile.draft}
			oninput={(event) => editDraft(event.currentTarget.value)}
		></textarea>
	{/if}
</section>
