import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { createDialogueMiddleware } from './server/middleware.js'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Only the middleware receives these values. Never put the key in define or VITE_*.
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env }
  const connect = (server) => { server.middlewares.use(createDialogueMiddleware({ apiKey: env.OPENAI_API_KEY, model: env.OPENAI_MODEL || 'gpt-5.4-mini' })) }
  return { plugins: [react(), { name: 'local-character-dialogue', configureServer: connect, configurePreviewServer: connect }] }
})
