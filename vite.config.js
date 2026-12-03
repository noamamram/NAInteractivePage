import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // three.js (~580 kB min / ~148 kB gzip) is its own lazily-loaded chunk —
    // only fetched when a 3D scene is about to be shown.
    chunkSizeWarningLimit: 600,
  },
})
