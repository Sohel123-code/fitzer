import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const pages = readdirSync(import.meta.dirname)
  .filter((file) => file.endsWith('.html'))
  .map((file) => join(import.meta.dirname, file))

export default defineConfig({
  appType: 'mpa',
  server: {
    proxy: { '/ws/pose': { target: 'ws://127.0.0.1:8000', ws: true } },
  },
  build: { rollupOptions: { input: pages } },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'fitzer-local-ai',
      configureServer(server) {
        const config = loadEnv(server.config.mode, server.config.envDir, '')
        server.middlewares.use('/api/ai', async (req, res, next) => {
          try {
            const { handleAI } = await server.ssrLoadModule('/api/ai.js')
            await handleAI(req, res, config)
          } catch (error) {
            next(error)
          }
        })
      },
    },
  ],
})
