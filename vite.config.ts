import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [tailwindcss(), sveltekit()],
	server: {
		// The backend does not allow localhost origins, so development goes
		// through this same-origin proxy.
		proxy: {
			'/api': {
				target: process.env.LC_PROXY_TARGET || 'https://stage-table.novasplit.ai',
				changeOrigin: true
			}
		}
	}
});
