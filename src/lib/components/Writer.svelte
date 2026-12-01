<script lang="ts">
	import RunList from '$lib/components/RunList.svelte';
	import TaskForm from '$lib/components/TaskForm.svelte';
	import { T } from '$lib/UI/theme.svelte';
</script>

<aside class="flex min-h-0 flex-col border-l {T.line}" aria-label="AI writer">
	<div class="border-b px-3 py-1.5 {T.line}">
		<span class="text-xs font-semibold tracking-wide uppercase {T.muted}">AI writer</span>
	</div>
	<RunList />
	<div class="border-t p-3 {T.line}">
		<TaskForm />
	</div>
</aside>
