<script lang="ts">
	import { SvelteSet } from 'svelte/reactivity';
	import { createFile, deleteOpenFile, openPath, renameOpenFile } from '$lib/backend/workspace';
	import { busy, dirty, files, loading, openFile } from '$lib/stores/workspace.store';
	import type { TreeNode } from '$lib/types';
	import { T } from '$lib/UI/theme.svelte';
	import { buildTree } from '$lib/utils/tree';

	const expanded = new SvelteSet<string>();
	const tree = $derived(buildTree($files));

	const mayDiscard = () => !$dirty || confirm('Discard unsaved changes?');

	function choose(node: TreeNode) {
		if (!node.file) {
			if (!expanded.delete(node.path)) expanded.add(node.path);
		} else if (node.file.rowId !== $openFile?.file.rowId && mayDiscard()) {
			openPath(node.file);
		}
	}

	function newFile() {
		if (!mayDiscard()) return;
		const folder = $openFile?.file.path.split('/').slice(0, -1).join('/');
		const suggestion = folder ? `${folder}/new.md` : 'my-skill/SKILL.md';
		const path = prompt('New file path', suggestion)?.trim();
		if (path) createFile(path);
	}

	function rename() {
		const path = prompt('Rename or move to', $openFile?.file.path)?.trim();
		if (path) renameOpenFile(path);
	}

	function remove() {
		if (confirm(`Delete ${$openFile?.file.path}? This cannot be undone.`)) deleteOpenFile();
	}

	const action = `rounded px-1.5 py-0.5 text-xs ${T.body} ${T.hover}`;
</script>

{#snippet branch(nodes: TreeNode[], depth: number)}
	{#each nodes as node (`${node.file ? 'f' : 'd'}:${node.path}`)}
		<button
			class="flex w-full items-center gap-1 py-0.5 pr-2 text-left text-sm {node.file &&
			node.file.rowId === $openFile?.file.rowId
				? T.selected
				: `${T.body} ${T.hover}`}"
			style="padding-left: {depth * 12 + 8}px"
			title={node.path}
			onclick={() => choose(node)}
		>
			<span class="w-3 shrink-0 {T.faint}">
				{node.file ? '' : expanded.has(node.path) ? '▾' : '▸'}
			</span>
			<span class="truncate">{node.name}</span>
		</button>
		{#if !node.file && expanded.has(node.path)}
			{@render branch(node.children, depth + 1)}
		{/if}
	{/each}
{/snippet}

<nav class="flex min-h-0 flex-col border-r {T.line}" aria-label="Skill files">
	<div class="flex items-center justify-between border-b px-2 py-1.5 {T.line}">
		<span class="text-xs font-semibold tracking-wide uppercase {T.muted}">Explorer</span>
		<div class="flex gap-0.5">
			<button class={action} onclick={newFile} disabled={$busy || $loading}>New</button>
			<button class={action} onclick={rename} disabled={$busy || !$openFile}>Rename</button>
			<button class={action} onclick={remove} disabled={$busy || !$openFile}>Delete</button>
		</div>
	</div>
	<div class="min-h-0 flex-1 overflow-auto py-1">
		{#if $loading}
			<p class="px-3 py-2 text-sm {T.faint}">Loading…</p>
		{:else}
			{@render branch(tree, 0)}
		{/if}
	</div>
</nav>
