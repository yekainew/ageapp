import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

// https://vitejs.dev/config/
// base 路径：默认 '/'，部署到子路径（如 GitHub Pages /ageapp/）时通过环境变量覆盖
// 例：VITE_BASE=/ageapp/ npm run build:h5
export default defineConfig({
  plugins: [
    uni(),
  ],
  base: process.env.VITE_BASE || '/',
  build: {
    // 生产构建优化
    sourcemap: false,
    chunkSizeWarningLimit: 1000
  }
})