import { dev } from '$app/environment';

// Development is same-origin through the Vite proxy.
export const BACKEND = dev ? '' : 'https://stage-table.novasplit.ai';
export const JOB_BACKEND = dev ? '' : 'https://stage-ai.novasplit.ai';
