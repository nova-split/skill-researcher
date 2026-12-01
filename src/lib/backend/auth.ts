import { BACKEND } from '$lib/backend/config';
import { session } from '$lib/stores/auth.store';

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
	session.set({
		accessToken: body.access_token,
		userName: body.userinfo?.name || userName,
		expiresAt: body.expires_in ? Date.now() + body.expires_in * 1000 : undefined
	});
}

export function signOut(): void {
	session.set(null);
}
