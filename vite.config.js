import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import seoPages from './scripts/vite-plugin-seo.js'

export default defineConfig({
  // seoPages: HTML propio por ruta (título, OG y JSON-LD) + sitemap.xml.
  plugins: [react(), seoPages()],
  server: {
    port: 5173,
  },
})
