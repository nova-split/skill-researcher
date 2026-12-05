/** Controllers: call the backend, then put its answer into the stores. */
import { get } from 'svelte/store';
import { uploadBundle } from '$lib/backend/bundle';
import { jobStatus, submitJob } from '$lib/backend/jobs';
import * as tables from '$lib/backend/tables';
import { session } from '$lib/stores/auth.store';
import {
	busy,
	errorMessage,
	files,
	loading,
	openFile,
	queueing,
	resetWorkspace,
	runs,
	taskDraft
} from '$lib/stores/workspace.store';
import type { FileEntry, Row, Table } from '$lib/types';
import { sha256Hex } from '$lib/utils/hash';
import { pathProblem } from '$lib/utils/path';

let found: tables.Found | null = null;
let loadedFor = '';
let request = 0;

function fail(cause: unknown) {
	errorMessage.set(cause instanceof Error ? cause.message : 'Something went wrong.');
}

function toFile(row: Row, columns: Record<string, string>): FileEntry {
	return {
		rowId: row.row_id,
		path: String(row.row_data[columns.path] ?? ''),
		rev: Number(row.row_data[columns.rev] ?? 0)
	};
}

async function fetchFiles(table: Table) {
	const rows = await tables.listRows(table);
	files.set(rows.map((row) => toFile(row, table.columns)).filter((file) => file.path));
}

async function fetchRuns({ runs: table, jobWorkspaceId }: tables.Found) {
	const rows = await tables.listRows(table);
	const column = table.columns;
	const entries = rows.reverse().map((row) => ({
		id: row.row_id,
		prompt: String(row.row_data[column.prompt] ?? ''),
		status: String(row.row_data[column.status] ?? ''),
		output: String(row.row_data[column.output] ?? ''),
		error: String(row.row_data[column.error] ?? ''),
		jobId: Number(row.row_data[column.job_id] ?? 0),
		createdMs: Number(row.row_data[column.created_ms] ?? 0)
	}));
	// A runner that dies early never updates its row; the queue knows it failed.
	await Promise.all(
		entries.filter(isPending).map(async (entry) => {
			if (!jobWorkspaceId || !entry.jobId) return;
			if ((await jobStatus(jobWorkspaceId, entry.jobId).catch(() => '')) === 'FAIL') {
				entry.status = 'error';
				entry.error = 'The job failed before it could report why.';
			}
		})
	);
	runs.set(entries);
}

export async function loadWorkspace(): Promise<void> {
	const user = get(session);
	if (!user) return;
	// Moving between pages keeps the open file and its unsaved text.
	if (found && loadedFor === user.accessToken) return refreshRuns();
	resetWorkspace();
	found = null;
	loading.set(true);
	try {
		found = await tables.findTables();
		await Promise.all([fetchFiles(found.files), fetchRuns(found)]);
		loadedFor = user.accessToken;
		// A response that arrives after sign-out must not fill the cache again.
		if (get(session) !== user) resetWorkspace();
	} catch (cause) {
		fail(cause);
	} finally {
		loading.set(false);
	}
}

/** Run one backend action at a time and keep its error on screen. */
async function act(action: (table: Table) => Promise<void>): Promise<void> {
	if (get(busy) || !found) return;
	busy.set(true);
	errorMessage.set('');
	try {
		await action(found.files);
	} catch (cause) {
		fail(cause);
	} finally {
		busy.set(false);
	}
}

async function fetchOpenFile(table: Table, rowId: number, current: number) {
	const row = await tables.getRow(table, rowId);
	const bytes = await tables.readBlob(table, rowId, table.columns.content);
	if (current !== request) return;
	let text = '';
	let binary = false;
	try {
		text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
		binary = text.includes('\0');
	} catch {
		binary = true;
	}
	if (binary) text = '';
	openFile.set({ file: toFile(row, table.columns), saved: text, draft: text, binary });
}

export async function openPath(file: FileEntry): Promise<void> {
	await act(async (table) => {
		openFile.set(null);
		await fetchOpenFile(table, file.rowId, ++request);
	});
}

export function editDraft(draft: string): void {
	openFile.update((open) => open && { ...open, draft });
}

async function writeContent(table: Table, rowId: number, path: string, text: string, rev: number) {
	const bytes = new TextEncoder().encode(text);
	const sha256 = await sha256Hex(bytes);
	const name = path.split('/').pop()!;
	await tables.writeBlob(table, rowId, table.columns.content, new File([bytes], name));
	await tables.patchRow(table, rowId, {
		[table.columns.sha256]: sha256,
		[table.columns.rev]: rev
	});
}

/** Returns 'conflict' when someone else saved first and `overwrite` is false. */
export async function saveOpenFile(overwrite = false): Promise<'saved' | 'conflict' | void> {
	const open = get(openFile);
	if (!open || open.binary || open.draft === open.saved) return;
	let result: 'saved' | 'conflict' | undefined;
	await act(async (table) => {
		const { rowId, path, rev } = open.file;
		const latest = toFile(await tables.getRow(table, rowId), table.columns);
		if (latest.rev !== rev && !overwrite) {
			result = 'conflict';
			return;
		}
		await writeContent(table, rowId, path, open.draft, latest.rev + 1);
		await fetchOpenFile(table, rowId, ++request);
		await fetchFiles(table);
		result = 'saved';
	});
	return result;
}

export async function createFile(path: string): Promise<void> {
	const problem = pathProblem(
		path,
		get(files).map((file) => file.path)
	);
	if (problem) return errorMessage.set(problem);
	await act(async (table) => {
		const row = await tables.createRow(table, { [table.columns.path]: path });
		await writeContent(table, row.row_id, path, '', 1);
		await fetchFiles(table);
		await fetchOpenFile(table, row.row_id, ++request);
	});
}

export async function renameOpenFile(path: string): Promise<void> {
	const open = get(openFile);
	if (!open || path === open.file.path) return;
	const others = get(files).filter((file) => file.rowId !== open.file.rowId);
	const problem = pathProblem(
		path,
		others.map((file) => file.path)
	);
	if (problem) return errorMessage.set(problem);
	await act(async (table) => {
		await tables.patchRow(table, open.file.rowId, { [table.columns.path]: path });
		const file = toFile(await tables.getRow(table, open.file.rowId), table.columns);
		// Only the path changed; unsaved text stays in the editor.
		openFile.update((current) => current && { ...current, file });
		await fetchFiles(table);
	});
}

export async function deleteOpenFile(): Promise<void> {
	const open = get(openFile);
	if (!open) return;
	await act(async (table) => {
		await tables.deleteRow(table, open.file.rowId);
		openFile.set(null);
		await fetchFiles(table);
	});
}

export function isPending(run: { status: string }): boolean {
	return run.status === 'queued' || run.status === 'running';
}

export async function refreshRuns(): Promise<void> {
	if (!found || !get(session)) return;
	try {
		await fetchRuns(found);
	} catch (cause) {
		fail(cause);
	}
}

/** Pack the skills, record the task as a run, then put it on the job queue. */
export async function enqueueTask(): Promise<void> {
	const text = get(taskDraft);
	if (get(queueing) || !found || !text.trim()) return;
	const { files: skills, bundles, runs: table, workspaceId, jobWorkspaceId } = found;
	errorMessage.set('');
	if (!jobWorkspaceId) return errorMessage.set('This account cannot queue jobs.');
	if (new TextEncoder().encode(text).length > 100_000)
		return errorMessage.set('The task is too long.');
	queueing.set(true);
	try {
		const bundleId = await uploadBundle(skills, bundles);
		const column = table.columns;
		const row = await tables.createRow(table, {
			[column.prompt]: text,
			[column.status]: 'queued',
			[column.created_ms]: Date.now()
		});
		try {
			const jobId = await submitJob(jobWorkspaceId, {
				workspace_id: workspaceId,
				run_id: row.row_id,
				bundle_id: bundleId
			});
			await tables.patchRow(table, row.row_id, { [column.job_id]: jobId });
			taskDraft.set('');
		} catch (cause) {
			const message = cause instanceof Error ? cause.message : 'Could not queue the job.';
			await tables.patchRow(table, row.row_id, {
				[column.status]: 'error',
				[column.error]: message
			});
			errorMessage.set(message);
		}
	} catch (cause) {
		fail(cause);
	} finally {
		queueing.set(false);
		await refreshRuns();
	}
}
