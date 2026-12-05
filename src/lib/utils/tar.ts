/** Write an uncompressed POSIX tar. Names that ustar cannot hold go in a pax header. */

const BLOCK = 512;
const encoder = new TextEncoder();

export interface TarEntry {
	path: string;
	content: Uint8Array<ArrayBuffer>;
}

function header(name: string, size: number, type: '0' | 'x'): Uint8Array<ArrayBuffer> {
	const block = new Uint8Array(BLOCK);
	const put = (text: string, offset: number) => block.set(encoder.encode(text), offset);
	put(name, 0);
	put('0000644\0', 100);
	put('0000000\0', 108);
	put('0000000\0', 116);
	put(`${size.toString(8).padStart(11, '0')}\0`, 124);
	put('00000000000\0', 136);
	put(type, 156);
	put('ustar\x0000', 257);
	// The checksum is computed with its own field filled with spaces.
	put('        ', 148);
	const sum = block.reduce((total, byte) => total + byte, 0);
	put(`${sum.toString(8).padStart(6, '0')}\0 `, 148);
	return block;
}

const padding = (size: number) => new Uint8Array((BLOCK - (size % BLOCK)) % BLOCK);

/** A pax record starts with its own total length, which includes those digits. */
function paxPath(path: string): Uint8Array<ArrayBuffer> {
	const rest = ` path=${path}\n`;
	const size = encoder.encode(rest).length;
	let length = size + String(size).length;
	length = size + String(length).length;
	return encoder.encode(`${length}${rest}`);
}

export function tar(entries: TarEntry[]): Blob {
	const parts: Uint8Array<ArrayBuffer>[] = [];
	for (const { path, content } of entries) {
		const plain = /^[\x20-\x7e]{1,100}$/.test(path);
		if (!plain) {
			const record = paxPath(path);
			parts.push(header('pax', record.length, 'x'), record, padding(record.length));
		}
		parts.push(header(plain ? path : 'file', content.length, '0'), content);
		parts.push(padding(content.length));
	}
	parts.push(new Uint8Array(BLOCK * 2));
	return new Blob(parts, { type: 'application/x-tar' });
}
