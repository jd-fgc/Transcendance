import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig({
  plugins: [vue()],
  server: {
    host: '0.0.0.0',
    fs: {
      allow: [
        "..",
        path.resolve(__dirname, '../../game'),
        path.resolve(__dirname, '../game')
      ]
    }
  },
  resolve: {
  alias: {
    '@game': '/game'
  }
}
})
