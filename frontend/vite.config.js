import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()]
})

export default {
  server: {
    host: '0.0.0.0'
  }
}
