import { signIn } from '$lib/backend/auth';

/** UI-only login state: form input, pending flag and the form's error line. */
export const loginForm = $state({ userName: '', password: '', error: '', pending: false });

export function resetLoginForm(): void {
	Object.assign(loginForm, { userName: '', password: '', error: '', pending: false });
}

/** Resolves true once signed in. */
export async function submitLogin(): Promise<boolean> {
	const userName = loginForm.userName.trim();
	if (!userName || !loginForm.password || loginForm.pending) return false;
	loginForm.pending = true;
	loginForm.error = '';
	try {
		await signIn(userName, loginForm.password);
		loginForm.password = '';
		return true;
	} catch (cause) {
		loginForm.error = cause instanceof Error ? cause.message : 'Sign in failed.';
		return false;
	} finally {
		loginForm.pending = false;
	}
}
