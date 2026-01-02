import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3004,
        host: '0.0.0.0',
        allowedHosts: ['0.0.0.0', '100.116.47.110'],
        proxy: {
          '/api': {
            target: 'http://100.116.47.110:8084',
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api/, '')
          },
          '/ws': {
            target: 'http://100.116.47.110:8084',
            ws: true,
            changeOrigin: true,
          }
        }
      },
      preview: {
        port: 3004,
        host: '0.0.0.0'
      },
      plugins: [react()],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
