import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import.meta.dirname

export default defineConfig({
  plugins: [vue()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    hmr: {
      clientPort: 8443,
      protocol: 'wss'
    },
    fs: {
      allow: [
        "..",
        path.resolve(import.meta.dirname, '../../game'),
        path.resolve(import.meta.dirname, '../game')
      ]
    }
  }
})
