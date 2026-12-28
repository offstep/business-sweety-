import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Deux entrées indépendantes : la boutique publique et l'administration privée.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        admin: 'admin.html',
      },
    },
  },
});
