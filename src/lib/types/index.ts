export interface Session {
	accessToken: string;
	userName: string;
	expiresAt?: number;
}

export interface Table {
	id: string | number;
	columns: Record<string, string>;
}

export interface Row {
	row_id: number;
	row_data: Record<string, unknown>;
}

export interface FileEntry {
	rowId: number;
	path: string;
	rev: number;
}

export interface RunEntry {
	id: number;
	prompt: string;
	status: string;
	output: string;
	error: string;
	jobId: number;
	createdMs: number;
}

export interface TreeNode {
	name: string;
	path: string;
	file?: FileEntry;
	children: TreeNode[];
}

/** The open file: `saved` mirrors the backend, `draft` is what the user typed. */
export interface OpenFile {
	file: FileEntry;
	saved: string;
	draft: string;
	binary: boolean;
}
