import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/', // Add this line
  server: {
    proxy: {
      '/api': {
        target: 'https://staging-media.hazwoper-osha.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
  plugins: [react()],
  define: {
    global: {},
  },
  build: {
    sourcemap: true,
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'ui-vendor': ['@shadcn/ui'],
        },
      },
    },
  },
  optimizeDeps: {
    exclude: ['js-big-decimal'],
  },
})
