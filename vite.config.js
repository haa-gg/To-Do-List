import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/To-Do-List/',
  build: {
    target: 'chrome58', // Targeting older browsers for Raspberry Pi compatibility
    cssTarget: 'chrome58'
  }
})
