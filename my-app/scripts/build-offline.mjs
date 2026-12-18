import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import react from '@vitejs/plugin-react'

const root = new URL('../', import.meta.url)
const destination = new URL('offline/Your-Pixel-World.html', root)

// Do not load the local dialogue middleware or account settings into the handout.
const { output } = await build({
  root: fileURLToPath(root),
  base: './',
  configFile: false,
  envDir: false,
  envPrefix: [],
  plugins: [react()],
  build: { write: false, modulePreload: false, cssCodeSplit: false },
})
const entry = output.find(item => item.type === 'chunk' && item.isEntry)
const css = output.find(item => item.fileName.endsWith('.css'))
const page = output.find(item => item.fileName === 'index.html')
if (!entry || !css || !page || output.length !== 3 || entry.imports.length || entry.dynamicImports.length) {
  throw new Error('Expected one self-contained JavaScript bundle, one stylesheet and index.html.')
}

const icon = await readFile(new URL('public/favicon.svg', root), 'base64')
const policy = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; connect-src 'none'"
// Escape HTML end tags and insert bundles via callbacks so JS replacement tokens stay literal.
const html = page.source
  .replace('<head>', `<head>\n    <meta http-equiv="Content-Security-Policy" content="${policy}">`)
  .replace('./favicon.svg', `data:image/svg+xml;base64,${icon}`)
  .replace(/<link rel="stylesheet"[^>]+>/, () => `<style>${css.source.replace(/<\/style/gi, '<\\/style')}</style>`)
  .replace(/<script type="module"[^>]+><\/script>/, () => `<script type="module">${entry.code.replace(/<\/script/gi, '<\\/script')}</script>`)
if (/<(?:script|link)\b[^>]+(?:src|href)="(?!data:)/i.test(html) || /api\.openai\.com|\/api\/dialogue/.test(html)) {
  throw new Error('The offline build contains an external asset or a dialogue endpoint.')
}
await mkdir(new URL('offline/', root), { recursive: true })
await writeFile(destination, html)
console.log(`Offline game written to ${fileURLToPath(destination)}`)
