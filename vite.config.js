import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Les adresses qui commencent par /api sont envoyées au backend Spring Boot
    proxy: {
      '/api': 'http://localhost:8443'
    }
  }
})