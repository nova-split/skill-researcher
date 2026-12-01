import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [tailwindcss(), sveltekit()],
	server: {
		// The backend does not allow localhost origins, so development goes
		// through this same-origin proxy.
		proxy: {
			// Listed first: the job queue lives on another server.
			'/api/v1/job': {
				target: process.env.JOB_PROXY_TARGET || 'https://stage-ai.novasplit.ai',
				changeOrigin: true
			},
			'/api': {
				target: process.env.LC_PROXY_TARGET || 'https://stage-table.novasplit.ai',
				changeOrigin: true
			}
		}
	}
});
