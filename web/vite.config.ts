import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5180,
    strictPort: true,
    proxy: {
      '/api/applications': {
        target: 'http://localhost:8091',
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
      '/api/schools': {
        target: 'http://localhost:8092',
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.ts'],
  },
});
