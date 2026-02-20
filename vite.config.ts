import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/slimeHive/',
  plugins: [react()],
  worker: {
    format: 'es',
  },
  server: {
    port: 3000,
  },
});
