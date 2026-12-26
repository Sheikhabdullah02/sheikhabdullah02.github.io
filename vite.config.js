import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base: works at a domain root and under a repository path.
export default defineConfig({ base: './', plugins: [react()] })
