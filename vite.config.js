import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const target = env.VITE_API_PROXY_TARGET || 'https://idel.yes-project.ru';
  return {
  server: { host: env.VITE_DEV_HOST || '127.0.0.1', port: Number(env.VITE_DEV_PORT || 5175), strictPort: true, proxy: {
    '/api': { target, changeOrigin: true },
    '/upload': { target, changeOrigin: true },
  } },
  plugins: [
    vue({ template: { transformAssetUrls: false } }),
    {
      name: 'idel-dev-entry',
      apply: 'serve',
      transformIndexHtml: { order: 'pre', handler(html) {
        return html.replace('<script src="build/app.js"></script>', '<script type="module" src="/src/main.js"></script>');
      } },
    },
  ],
  publicDir: false,
  define: { 'process.env.NODE_ENV': JSON.stringify(command === 'serve' ? 'development' : 'production') },
  build: {
    outDir: 'build',
    target: 'es2018',
    lib: { entry: 'src/main.js', name: 'IdelApp', formats: ['iife'], fileName: () => 'app.js' },
  },
};
});
