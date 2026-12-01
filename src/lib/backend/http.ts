import { get } from 'svelte/store';
import { signOut } from '$lib/backend/auth';
import { BACKEND } from '$lib/backend/config';
import { session } from '$lib/stores/auth.store';

export async function api(path: string, init: RequestInit = {}, base = BACKEND): Promise<Response> {
	const token = get(session)?.accessToken;
	if (!token) throw new Error('Please sign in again.');
	const headers = new Headers(init.headers);
	headers.set('Authorization', `Bearer ${token}`);
	if (typeof init.body === 'string') headers.set('Content-Type', 'application/json');
	let response: Response;
	try {
		response = await fetch(`${base}/api/v1${path}`, { ...init, headers, cache: 'no-store' });
	} catch {
		throw new Error('Cannot reach the server.');
	}
	if (response.status === 401) {
		signOut();
		throw new Error('Your session expired. Please sign in again.');
	}
	if (!response.ok) {
		const detail = await response
			.json()
			.then((body) => body.detail)
			.catch(() => '');
		const reason = typeof detail === 'string' && detail ? `: ${detail}` : '.';
		throw new Error(`Request failed (HTTP ${response.status})${reason}`);
	}
	return response;
}
