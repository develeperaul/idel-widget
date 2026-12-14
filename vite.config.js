import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const target = env.VITE_API_PROXY_TARGET;
  const base = env.VITE_API_BASE_URL;
  if (!base) throw new Error('Укажите VITE_API_BASE_URL в .env');
  if (command === 'build' && !/^https?:\/\//i.test(base)) {
    throw new Error('Для Unreal требуется абсолютный VITE_API_BASE_URL');
  }
  if (command === 'serve' && !target) throw new Error('Укажите VITE_API_PROXY_TARGET в .env');
  if (env.VITE_WIDGET_PROFILE && !['idel', 'omega'].includes(env.VITE_WIDGET_PROFILE)) {
    throw new Error('VITE_WIDGET_PROFILE должен быть idel или omega');
  }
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
