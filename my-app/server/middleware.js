import { createHash } from 'node:crypto'
import { DialogueError, errorMessages, generateDialogue, validateRequest } from './dialogue.js'

const loopback = (host) => ['127.0.0.1', '::1', '::ffff:127.0.0.1', 'localhost', '[::1]'].includes(host)

// Local preview only. A public deployment needs authenticated users and per-user
// quotas before exposing a paid model endpoint; Firebase static hosting alone is insufficient.
export function createDialogueMiddleware(options = {}) {
  const cache = new Map()
  let windowStart = Date.now(), requests = 0, inFlight = 0
  return async function dialogueMiddleware(req, res, next) {
    if (req.url?.split('?')[0] !== '/api/dialogue') return next()
    const send = (status, body) => {
      if (res.destroyed) return
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
      res.end(JSON.stringify(body))
    }
    try {
      if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return send(405, { code: 'invalid_request', message: errorMessages.invalid_request }) }
      let origin, host
      try { origin = new URL(req.headers.origin); host = new URL(`http://${req.headers.host}`) } catch { throw new DialogueError('forbidden', 403) }
      if (!loopback(req.socket.remoteAddress) || !loopback(host.hostname) || origin.host !== host.host
        || !['http:', 'https:'].includes(origin.protocol) || req.headers['x-pwb-dialogue'] !== '1'
        || !req.headers['content-type']?.startsWith('application/json')) throw new DialogueError('forbidden', 403)
      let size = 0, chunks = []
      for await (const chunk of req) {
        size += chunk.length
        if (size > 24000) throw new DialogueError('invalid_request', 413)
        chunks.push(chunk)
      }
      let body
      try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')) } catch { throw new DialogueError('invalid_request', 400) }
      const input = validateRequest(body)
      // Offline turns make no paid requests and do not need the provider quota/cache.
      if (!options.apiKey?.trim()) return send(200, await generateDialogue(input, options))
      const now = Date.now()
      for (const [key, entry] of cache) if (entry.expires <= now) cache.delete(key)
      const signature = createHash('sha256').update(JSON.stringify(input)).digest('hex')
      let entry = cache.get(input.requestId)
      if (entry && entry.signature !== signature) throw new DialogueError('invalid_request', 409)
      if (!entry) {
        if (now - windowStart >= 60000) { windowStart = now; requests = 0 }
        if (requests >= 30 || inFlight >= 3) throw new DialogueError('busy', 429)
        requests++; inFlight++
        if (cache.size >= 120) cache.delete(cache.keys().next().value)
        const promise = generateDialogue(input, options).finally(() => { inFlight-- })
        entry = { signature, promise, expires: now + 300000 }
        cache.set(input.requestId, entry)
        promise.catch(() => { if (cache.get(input.requestId) === entry) cache.delete(input.requestId) })
      }
      send(200, await entry.promise)
    } catch (error) {
      const failure = error instanceof DialogueError ? error : new DialogueError('unavailable', 503)
      send(failure.status, { code: failure.code, message: errorMessages[failure.code] })
    }
  }
}
