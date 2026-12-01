import { derived, writable } from 'svelte/store';
import { session } from '$lib/stores/auth.store';
import type { FileEntry, OpenFile, RunEntry } from '$lib/types';

/** Caches of backend responses. Only `lib/backend` controllers write them. */
export const files = writable<FileEntry[]>([]);
export const runs = writable<RunEntry[]>([]);
export const openFile = writable<OpenFile | null>(null);
/** The task being written; shared by the writer panel and the task page. */
export const taskDraft = writable('');
export const queueing = writable(false);

export const loading = writable(false);
export const busy = writable(false);
export const errorMessage = writable('');

export const dirty = derived(openFile, ($open) => !!$open && $open.draft !== $open.saved);

export function resetWorkspace(): void {
	files.set([]);
	runs.set([]);
	openFile.set(null);
	taskDraft.set('');
	errorMessage.set('');
}

// Signing out must not leave one account's data for the next one.
session.subscribe((value) => {
	if (!value) resetWorkspace();
});
