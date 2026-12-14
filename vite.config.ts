import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// base './' -> relative asset paths, so the same build works on Vercel,
// on GitHub Pages (https://<user>.github.io/<repo>/) or in any subfolder.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
