import { readdirSync } from 'node:fs'
import { basename, join } from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const pages = readdirSync(import.meta.dirname)
  .filter((file) => file.endsWith('.html'))
  .map((file) => join(import.meta.dirname, file))

// Match production URLs while serving separate HTML documents in dev and preview.
const routes = new Set(pages.map((file) => '/' + basename(file, '.html')))

function servePages(server) {
  server.middlewares.use((req, res, next) => {
    if (req.url.includes('?html-proxy')) return next()
    const pathname = req.url.split('?')[0]
    const page = pathname.replace(/\.html$/, '')
    const file = page === '/aicoach' ? '/coach' : page
    if (!routes.has(file) || !['GET', 'HEAD'].includes(req.method)) return next()

    const url = file === '/index' ? '/' : file === '/coach' ? '/aicoach' : file
    const query = req.url.slice(pathname.length)
    if (url !== pathname) {
      res.writeHead(308, { Location: url + query })
      return res.end()
    }
    req.url = file + '.html' + query
    next()
  })
}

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
      name: 'fitzer-page-urls',
      configureServer: servePages,
      configurePreviewServer: servePages,
    },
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
