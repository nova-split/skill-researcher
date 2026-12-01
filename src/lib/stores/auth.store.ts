import { writable } from 'svelte/store';
import type { Session } from '$lib/types';

// Namespaced: localStorage is shared by every page on this origin. The backend
// environment is part of the key so a token is never replayed against another.
const STORAGE_KEY = 'skill-researcher:session:stage';
const hasStorage = typeof localStorage !== 'undefined';

function load(): Session | null {
	if (!hasStorage) return null;
	// Drop the session stored by the earlier build, which used another backend.
	localStorage.removeItem('skill-researcher:session');
	try {
		const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Session | null;
		if (!saved?.accessToken) return null;
		if (saved.expiresAt && saved.expiresAt <= Date.now()) return null;
		return saved;
	} catch {
		return null;
	}
}

export const session = writable<Session | null>(load());

if (hasStorage) {
	session.subscribe((value) => {
		if (value) localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
		else localStorage.removeItem(STORAGE_KEY);
	});
}
