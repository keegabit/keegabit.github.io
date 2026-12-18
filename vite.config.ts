import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // A workspace-local pnpm store can contain symlinks back to the project.
  server: { watch: { ignored: ['**/.pnpm-store/**'] } },
  build: {
    rolldownOptions: {
      input: ['index.html', 'ping-pan/index.html', 'ig/index.html', 'play/index.html'],
    },
  },
})
