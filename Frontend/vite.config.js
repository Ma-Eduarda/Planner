import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Durante o desenvolvimento, as chamadas para /api vão para o backend (porta 5000).
// Na AWS, quem faz esse papel é o Nginx.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:5000' },
  },
})
