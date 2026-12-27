import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base 用相对路径：整站可以放在任意子目录，也可以直接发布为静态文件
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { port: 5188 },
  build: { assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
})
