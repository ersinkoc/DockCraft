import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/',
  resolve: {
    alias: [
      { find: '@', replacement: path.resolve(__dirname, './src') },
      // The playground runs the package's real generator: use the build in ../dist
      // (the deploy workflow runs `npm run build` in the repo root first)
      { find: '@oxog/dockcraft', replacement: path.resolve(__dirname, '../dist/index.js') },
      // Node built-ins imported by the package; only used for writing files and
      // scanning ports, which the playground (dry run) does not do
      { find: /^(fs|net|path)$/, replacement: path.resolve(__dirname, './src/lib/node-stubs.ts') },
    ],
  },
  build: {
    outDir: 'dist',
  },
})
