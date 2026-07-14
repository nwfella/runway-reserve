import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  build: {
    modulePreload: false,
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'strip-crossorigin',
      enforce: 'post',
      transformIndexHtml(html) {
        return html.replace(/\s*crossorigin(="[^"]*")?/gi, '');
      }
    }
  ],
})
