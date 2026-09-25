import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // The shared repository .env is intentionally outside the frontend folder.
  // Only VITE_ variables are exposed to this browser build.
  envDir: '..',
  plugins: [react(), tailwindcss()],
})
