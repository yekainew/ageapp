import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

// https://vitejs.dev/config/
// base 路径：默认 './'（相对路径），产物可部署到任意子路径（如 GitHub Pages /ageapp/）
// 也可通过环境变量覆盖，例：VITE_BASE=/ npm run build:h5（根路径部署）
export default defineConfig({
  plugins: [
    uni(),
  ],
  base: process.env.VITE_BASE || './',
  build: {
    // 生产构建优化
    sourcemap: false,
    chunkSizeWarningLimit: 1000,
    // 低内存环境优化：esbuild 压缩比 terser 省内存
    minify: 'esbuild',
    // 减少 rollup 并发工作线程的内存占用
    rollupOptions: {
      maxParallelFileOps: 4,
      treeshake: {
        moduleSideEffects: false
      }
    }
  },
  // sass 编译降内存：静默警告、禁用 source map、legacy 静默模式
  css: {
    preprocessorOptions: {
      scss: {
        silenceDeprecations: ['import', 'legacy-js-api', 'global-builtin'],
        sourceMap: false
      }
    }
  },
  // 降低 vite 文件监听与转换缓存开销
  optimizeDeps: {
    include: []
  }
})