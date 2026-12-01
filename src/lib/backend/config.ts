import { dev } from '$app/environment';

// Development is same-origin through the Vite proxy.
export const BACKEND = dev ? '' : 'https://stage-table.novasplit.ai';
