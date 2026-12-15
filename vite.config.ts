import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
const singleFile = process.env.SINGLE_FILE === '1'

export default defineConfig({
  // A relative base lets the single-file build be opened straight from disk.
  base: singleFile ? './' : '/',
  plugins: [react(), tailwindcss()],
  build: singleFile
    ? {
        // One bundle, so everything can be inlined into a single HTML file.
        rollupOptions: { output: { inlineDynamicImports: true } },
        assetsInlineLimit: Number.MAX_SAFE_INTEGER,
        cssCodeSplit: false,
      }
    : {
        // Keep the demo build honest: warn if a chunk grows past 500 kB.
        chunkSizeWarningLimit: 500,
      },
})
