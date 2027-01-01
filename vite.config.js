import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// На живия сайт гласът и разпознаването са на същия домейн; локално идват оттам през сървъра.
const proxy = { '/ChromeAddonTalkBG': { target: 'https://dizag.github.io', changeOrigin: true } }

// https://vite.dev/config/
export default defineConfig({
  base: './', // относителни пътища: работи и в подпапка (GitHub Pages)
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
})
