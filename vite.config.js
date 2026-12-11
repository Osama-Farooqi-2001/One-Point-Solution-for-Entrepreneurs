import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: [['babel-plugin-react-compiler']],
      },
    }),
    tailwindcss(),
  ],
  server: {
    port: 5173,
    strictPort: true,
    // Open the app root — RootEntry sends signed-in users to their dashboard.
    open: '/',
    proxy: {
      '/api': {
        target: 'http://localhost:5185',
        changeOrigin: true,
        secure: false,
      },
      // Profile pictures and documents are often served outside /api
      '/uploads': {
        target: 'http://localhost:5185',
        changeOrigin: true,
        secure: false,
      },
      '/media': {
        target: 'http://localhost:5185',
        changeOrigin: true,
        secure: false,
      },
      '/files': {
        target: 'http://localhost:5185',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
