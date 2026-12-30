import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/** Builds into ../book so the static site serves the page at /book/ with no server changes. */
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: { outDir: '../book', emptyOutDir: true },
});
