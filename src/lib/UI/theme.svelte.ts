/**
 * Single source of truth for styling colours. Components use `{T.token}` and
 * never decide dark or light themselves. Only the dark theme exists so far.
 */
export const T = {
	panel: 'border border-white/10 bg-white/5',
	line: 'border-white/10',
	heading: 'text-slate-50',
	body: 'text-slate-300',
	muted: 'text-slate-400',
	faint: 'text-slate-500',
	accent: 'bg-indigo-500 text-white hover:bg-indigo-400',
	danger: 'border border-rose-400/30 bg-rose-500/15 text-rose-200',
	field: 'border border-white/15 bg-white/5 text-slate-100',
	editor: 'bg-transparent text-slate-100',
	hover: 'hover:bg-white/10',
	selected: 'bg-indigo-500/25 text-white',
	outline: 'border border-white/15'
};
