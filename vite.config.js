import { defineConfig } from 'vite'
import path from 'node:path'
import electron from 'vite-plugin-electron/simple'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    electron({
      main: {
        entry: 'main.js',
      },
      preload: {
        input: path.join(__dirname, 'preload.js'),
      },
      renderer: {},
    }),
  ],
})
