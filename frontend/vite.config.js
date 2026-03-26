import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  test: {
    globals: true,        // Allows using describe/it/expect without imports
    environment: 'jsdom', // Simulates a browser environment
    setupFiles: './src/test/setup.js', // Runs before every test file
  },
})
