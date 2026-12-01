import type { FileEntry, TreeNode } from '$lib/types';

/** Folders are implied by the file paths. Folders sort first, then by name. */
export function buildTree(files: FileEntry[]): TreeNode[] {
	const root: TreeNode = { name: '', path: '', children: [] };
	for (const file of files) {
		let node = root;
		const parts = file.path.split('/');
		parts.forEach((name, index) => {
			const path = parts.slice(0, index + 1).join('/');
			const isFile = index === parts.length - 1;
			let child = node.children.find((c) => c.name === name && !c.file === !isFile);
			if (!child) {
				child = { name, path, file: isFile ? file : undefined, children: [] };
				node.children.push(child);
			}
			node = child;
		});
	}
	const sort = (nodes: TreeNode[]) => {
		nodes.sort((a, b) => Number(!!a.file) - Number(!!b.file) || a.name.localeCompare(b.name));
		nodes.forEach((n) => sort(n.children));
	};
	sort(root.children);
	return root.children;
}
