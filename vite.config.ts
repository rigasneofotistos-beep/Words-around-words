import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// base './' -> relative asset paths, so the same build works on Vercel,
// on GitHub Pages (https://<user>.github.io/<repo>/) or in any subfolder.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  // The main chunk (~700 kB, ~190 kB gzipped) is mostly moon data and both languages' texts,
  // which every page needs. Secondary pages are lazy-loaded in App.tsx.
  build: { chunkSizeWarningLimit: 800 },
})
