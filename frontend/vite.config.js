// frontend/vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // --- THIS BLOCK IS THE PROXY CONFIGURATION ---
    proxy: {
      // When the frontend requests /api/..., Vite forwards it to http://localhost:5000/...
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true, // Needed for virtual hosting
        secure: false,      // Needed if your backend isn't using HTTPS (which it isn't locally)
      },
    },
    
  },
})