import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/vfit2027/',
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
  },
});
