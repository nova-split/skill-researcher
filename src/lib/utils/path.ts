/** The same rules the runner applies; returns '' when the path is acceptable. */
export function pathProblem(path: string, others: string[]): string {
	if (!path || path.includes('\\') || /\p{Cc}/u.test(path))
		return 'Enter a path without backslashes or control characters.';
	if (path.split('/').some((part) => part === '' || part === '.' || part === '..'))
		return 'Use a relative path such as my-skill/SKILL.md.';
	if (others.some((other) => other.toLowerCase() === path.toLowerCase()))
		return 'A file with this path already exists.';
	return '';
}
