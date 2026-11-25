// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Modified for btGuo/zui: keep root builds compatible and allow a proxy prefix.
const base = `${(process.env.ZUI_BASE_PATH || '/').replace(/\/$/, '')}/`;
if (!/^\/(?:[a-zA-Z0-9._~-]+\/)*$/.test(base) || base.split('/').some((part) => part === '.' || part === '..')) {
  throw new Error('ZUI_BASE_PATH must be an absolute URL path, for example / or /zot/');
}

export default defineConfig({
  base,
  plugins: [
    react({
      include: '**/*.{jsx,js}'
    })
  ],
  publicDir: 'public',
  resolve: {
    alias: {
      api: path.resolve(__dirname, './src/api.js'),
      utilities: path.resolve(__dirname, './src/utilities'),
      components: path.resolve(__dirname, './src/components'),
      pages: path.resolve(__dirname, './src/pages'),
      assets: path.resolve(__dirname, './src/assets'),
      theme: path.resolve(__dirname, './src/theme'),
      __mocks__: path.resolve(__dirname, './src/__mocks__'),
      host: path.resolve(__dirname, './src/host.js'),
      session: path.resolve(__dirname, './src/session.js')
    }
  },
  build: {
    outDir: 'build'
  },
  esbuild: {
    loader: 'jsx',
    include: /src\/.*\.[jt]sx?$/,
    exclude: []
  }
});
