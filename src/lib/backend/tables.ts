import { api } from '$lib/backend/http';
import type { Row, Table } from '$lib/types';

interface Column {
	name: string;
	column_id: string;
}

interface Schema {
	workspaces: { workspace_id: string; workspace_name: string; level?: string }[];
	tables: {
		workspace_id: string;
		table_id: string | number;
		table_name?: string;
		columns?: Column[];
		config?: { columns?: Column[] };
	}[];
}

export interface Found {
	files: Table;
	runs: Table;
	bundles: Table;
	workspaceId: string;
	/** The caller's job workspace; undefined when this account cannot queue jobs. */
	jobWorkspaceId?: string;
}

/** Resolve the experiment's tables by name; ids differ between environments. */
export async function findTables(): Promise<Found> {
	const schema: Schema = await (await api('/workspaces_tables')).json();
	const workspaces = new Set(
		schema.workspaces
			.filter((w) => w.workspace_name === 'skill-researcher')
			.map((w) => w.workspace_id)
	);
	function table(name: string): Table {
		const found = schema.tables.find(
			(t) => workspaces.has(t.workspace_id) && (t.table_name ?? t.table_id) === name
		);
		if (!found) throw new Error('This account has no skill-researcher tables yet.');
		const columns = found.config?.columns ?? found.columns ?? [];
		return {
			id: found.table_id,
			columns: Object.fromEntries(columns.map((c) => [c.name, c.column_id]))
		};
	}
	const files = table('skill-researcher');
	const runs = table('runs');
	const bundles = table('skill-researcher-runner');
	const workspaceId = schema.tables.find((t) => t.table_id === runs.id)!.workspace_id;
	const jobs = schema.workspaces.find((w) => w.workspace_name === 'seo' && w.level === 'owner');
	return { files, runs, bundles, workspaceId, jobWorkspaceId: jobs?.workspace_id };
}

const rows = (table: Table) => `/tables/${encodeURIComponent(table.id)}/rows`;

export async function listRows(table: Table): Promise<Row[]> {
	const ids = encodeURIComponent(JSON.stringify([table.id]));
	const body = await (await api(`/rows?table_ids=${ids}&sort_by=row_id&desc=false`)).json();
	return body.items;
}

export const getRow = async (table: Table, id: number): Promise<Row> =>
	(await api(`${rows(table)}/${id}`)).json();

export const createRow = async (table: Table, data: Record<string, unknown>): Promise<Row> =>
	(await api(rows(table), { method: 'POST', body: JSON.stringify({ row_data: data }) })).json();

export async function patchRow(table: Table, id: number, data: Record<string, unknown>) {
	await api(`${rows(table)}/${id}`, { method: 'PATCH', body: JSON.stringify({ row_data: data }) });
}

export async function deleteRow(table: Table, id: number) {
	await api(`${rows(table)}/${id}`, { method: 'DELETE' });
}

export async function readBlob(table: Table, id: number, column: string): Promise<ArrayBuffer> {
	return (await api(`${rows(table)}/${id}/blob/${column}`)).arrayBuffer();
}

export async function writeBlob(table: Table, id: number, column: string, file: File) {
	const form = new FormData();
	form.set('file', file);
	await api(`${rows(table)}/${id}/blob/${column}`, { method: 'PUT', body: form });
}
