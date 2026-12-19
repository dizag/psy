import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: './', // относителни пътища: работи и в подпапка (GitHub Pages)
  plugins: [react()],
})
