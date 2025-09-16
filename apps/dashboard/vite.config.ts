import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@widget-dashboard/core': path.resolve(__dirname, '../../packages/core/dist'),
      '@widget-dashboard/widgets': path.resolve(__dirname, '../../packages/widgets/dist'),
    },
  },
  server: {
    port: 5173,
    host: true,
  },
});
