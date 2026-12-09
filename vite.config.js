import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Caminhos relativos para funcionar no GitHub Pages (https://usuario.github.io/repositorio/)
  base: './',
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'node',
  },
})
