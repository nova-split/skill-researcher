import { writable } from 'svelte/store';
import { dev } from '$app/environment';

// Development is same-origin through the Vite proxy.
const BACKEND = dev ? '' : 'https://table.novasplit.ai';

// Namespaced: localStorage is shared by every page on this origin.
const STORAGE_KEY = 'skill-researcher:session';

export interface Session {
	accessToken: string;
	userName: string;
	expiresAt?: number;
}

function load(): Session | null {
	if (typeof localStorage === 'undefined') return null;
	try {
		const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Session | null;
		if (!saved?.accessToken) return null;
		if (saved.expiresAt && saved.expiresAt <= Date.now()) {
			localStorage.removeItem(STORAGE_KEY);
			return null;
		}
		return saved;
	} catch {
		return null;
	}
}

export const session = writable<Session | null>(load());

export async function signIn(userName: string, password: string): Promise<void> {
	let response: Response;
	try {
		response = await fetch(`${BACKEND}/api/v1/login/password`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ user_name: userName, password })
		});
	} catch {
		throw new Error('Cannot reach the server. Please try again later.');
	}
	if (response.status === 401) throw new Error('Wrong user name or password.');
	if (!response.ok) throw new Error(`Sign in failed (HTTP ${response.status}).`);

	const body = await response.json();
	if (!body.access_token) throw new Error('Sign in failed. Please try again.');

	// The refresh token is deliberately not kept: an expired session signs in again.
	const next: Session = {
		accessToken: body.access_token,
		userName: body.userinfo?.name || userName,
		expiresAt: body.expires_in ? Date.now() + body.expires_in * 1000 : undefined
	};
	localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
	session.set(next);
}

export function signOut(): void {
	localStorage.removeItem(STORAGE_KEY);
	session.set(null);
}
