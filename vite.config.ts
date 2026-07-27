import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import packageJson from './package.json'

// https://vite.dev/config/
export default defineConfig({
  // Base path for GitHub Pages deployment
  base: process.env.GITHUB_ACTIONS ? '/hawkbit-updater-ui/' : '/',
  envPrefix: ['VITE_', 'API_'],
  plugins: [react()],
  define: {
    // Inject version info from package.json
    __APP_VERSION__: JSON.stringify(packageJson.version),
    __APP_NAME__: JSON.stringify(packageJson.name),
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
    // Fix for sockjs-client and @stomp/stompjs
    global: 'globalThis',
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    // 监听 0.0.0.0，终端会打印 Network 地址，便于用本机局域网 IP（如 10.11.0.x）从其他设备访问
    host: true,
    port: 5174,
    proxy: {
      '/rest': {
        // target: 'http://10.10.4.167:8090',
        target: 'http://localhost:8090',
        changeOrigin: true,
        secure: false,
        timeout: 120000,       // 2 min — S3 upload 可能需几秒
        proxyTimeout: 120000,
        configure: (proxy) => {
          proxy.on('proxyRes', (proxyRes) => {
            if (proxyRes.statusCode === 401) {
              delete proxyRes.headers['www-authenticate'];
            }
          });
        },
      },
      '/ws': {
        // target: 'http://10.10.4.167:8090',
        target: 'http://localhost:8090',
        changeOrigin: true,
        secure: false,
        ws: true,
      },
    },
  },
})
