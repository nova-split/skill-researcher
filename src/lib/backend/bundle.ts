import * as tables from '$lib/backend/tables';
import type { Row, Table } from '$lib/types';
import { sha256Hex } from '$lib/utils/hash';
import { pathProblem } from '$lib/utils/path';
import { tar, type TarEntry } from '$lib/utils/tar';

const PARALLEL = 8;

/** Read the saved files from the backend, so the tar holds what is stored now. */
async function readFiles(files: Table): Promise<TarEntry[]> {
	const rows = await tables.listRows(files);
	const paths: string[] = [];
	for (const row of rows) {
		const path = String(row.row_data[files.columns.path] ?? '');
		const problem = pathProblem(path, paths);
		if (problem) throw new Error(`${path || `Row ${row.row_id}`}: ${problem}`);
		paths.push(path);
	}
	if (!paths.some((path) => path.split('/').pop() === 'SKILL.md'))
		throw new Error('Add a SKILL.md before running.');

	const entries: TarEntry[] = [];
	const read = async (row: Row, index: number) => {
		const content = await tables.readBlob(files, row.row_id, files.columns.content);
		entries[index] = { path: paths[index], content: new Uint8Array(content) };
	};
	for (let start = 0; start < rows.length; start += PARALLEL) {
		const batch = rows.slice(start, start + PARALLEL);
		await Promise.all(batch.map((row, offset) => read(row, start + offset)));
	}
	return entries;
}

/** Pack every skill file into one tar and store it; returns the new bundle row. */
export async function uploadBundle(files: Table, bundles: Table): Promise<number> {
	const entries = await readFiles(files);
	const archive = tar(entries);
	const column = bundles.columns;
	const row = await tables.createRow(bundles, {
		[column.sha256]: await sha256Hex(await archive.arrayBuffer()),
		[column.files]: entries.length,
		[column.created_ms]: Date.now()
	});
	try {
		const file = new File([archive], 'skills.tar', { type: archive.type });
		await tables.writeBlob(bundles, row.row_id, column.bundle, file);
	} catch (cause) {
		await tables.deleteRow(bundles, row.row_id);
		throw cause;
	}
	return row.row_id;
}
