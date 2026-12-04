import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        // React changes rarely, so browsers can cache it apart from app code.
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules\/(react|react-dom|react-router|scheduler)\// },
          ],
        },
      },
    },
  },
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, 'src') },
  },
  server: {
    proxy: {
      '/api': process.env.API_URL ?? 'http://localhost:3100',
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    restoreMocks: true,
    unstubGlobals: true,
    coverage: {
      include: ['src/**/*.{js,jsx}'],
      // Generated shadcn files, the entry point and test support are not app logic.
      exclude: ['src/components/ui/**', 'src/lib/utils.js', 'src/main.jsx', 'src/test/**'],
      thresholds: { statements: 95, branches: 90, functions: 95, lines: 95 },
    },
  },
})
