import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import demoPlugin from './dev/preview.js'

export default defineConfig(({ mode, command, isPreview }) => {
  const demo = mode === 'demo'
  if (demo && (command !== 'serve' || isPreview)) {
    throw Error('Demo mode is only available through npm run demo.')
  }

  return {
    plugins: [react(), tailwindcss(), demo && demoPlugin()],
    test: {
      include: ['{src,dev}/**/*.test.{js,jsx}'],
      environment: 'jsdom',
      setupFiles: './src/test-setup.js',
    },
  }
})
