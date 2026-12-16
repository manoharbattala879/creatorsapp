import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Tailwind v4 ships as a Vite plugin, so there is no tailwind.config.js:
// design tokens live in src/index.css inside an @theme block.
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
