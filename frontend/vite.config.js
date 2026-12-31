import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Same-origin API calls in development, so the session cookie just works.
  server: { proxy: { '/api': process.env.API_URL || 'http://localhost:5000' } },
  test: { environment: 'jsdom', setupFiles: './src/test/setup.js' },
});
