import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { visualizer } from 'rollup-plugin-visualizer';

// This Vite version uses Rolldown for production builds.
// manualChunks (Rollup-style object form) is not supported here, so we use
// rolldownOptions.output.advancedChunks for equivalent vendor splitting.
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    visualizer({ filename: 'dist/stats.html', gzipSize: true, open: false }),
  ],
  preview: {
    headers: { 'Cache-Control': 'no-cache' }, // default: HTML revalidates
  },
  build: {
    sourcemap: true,
    chunkSizeWarningLimit: 250, // kB; fail your own review above this
    rolldownOptions: {
      output: {
        advancedChunks: {
          groups: [
            { name: 'react-vendor', test: /node_modules[\\/]react|react-dom|react-router/ },
            { name: 'query', test: /node_modules[\\/]@tanstack/ },
          ],
        },
      },
    },
  },
});