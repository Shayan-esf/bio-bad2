/* The request pipeline: everything that happens between a socket and a route handler.
 *
 * CORS, preflight, URL parsing, route lookup and the catch-all are the same on every request and
 * know nothing about the instance. The instance-specific gates (CSRF, throttling, Ghost Mode,
 * disabled accounts) and the error mapping for feature-module errors arrive as hooks, so this
 * module can be read — and tested — without a database behind it.
 */
import { envNumber } from './config.js'
import { log } from './log.js'

const APP_ORIGINS = new Set(['https://localhost', 'capacitor://localhost', 'http://localhost'])

export function createPipeline({ router, json, HttpError, onStart, beforeRoute, handleError }) {
  return async function handle(req, res) {
    onStart?.(req, res)
    // Same-origin (the deployed nginx-proxied web app) never triggers CORS, so this only matters
    // for the paired mobile app calling in from its own WebView origin. It carries no cookie
    // (auth is the Authorization header instead), so Allow-Credentials is deliberately never set —
    // reflecting the origin here can't expose the cookie session to anyone.
    const origin = req.headers.origin
    if (origin) { res.setHeader('Access-Control-Allow-Origin', origin); res.setHeader('Vary', 'Origin') }
    if (req.method === 'OPTIONS') {
      // Chrome's Private Network Access asks before a page reaches a LAN address (a phone pairing
      // with 192.168.x.x); an answer without this header is refused like a CORS failure (#329).
      // Only the app's own WebView origins get it, so an arbitrary website still can't reach a
      // LAN-only instance through the visitor's browser.
      const pna = String(req.headers['access-control-request-private-network'] || '').toLowerCase() === 'true'
        && APP_ORIGINS.has(origin)
      res.writeHead(204, {
        'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
        // The CF-Access-* pair: a phone's Cloudflare Access service token (frontend lib/api/cf-access.js),
        // for an Access application that passes OPTIONS through to the origin.
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Token, X-Client-Sig, X-Client-Ts, X-Client-Seq, X-App-Client, CF-Access-Client-Id, CF-Access-Client-Secret',
        'Access-Control-Max-Age': '86400',
        ...(pna ? { 'Access-Control-Allow-Private-Network': 'true' } : {}),
      })
      return res.end()
    }
    // A target that does not parse (`//`, `//api%2Fhealth`) is a bad request, not a server error —
    // and the try below only covers the route handler, so it is refused here.
    let url
    try { url = new URL(req.url, 'http://x') }
    catch { return json(res, 400, { error: 'bad request' }) }
    // The handful of routes whose path carries a parameter are matched by template in
    // kernel/router.js; every other key is a plain lookup in the table.
    const match = router.match(req.method, url.pathname)
    if (!match) {
      if (beforeRoute?.(req, res, `${req.method} ${url.pathname}`)) return
      return json(res, 404, { error: 'not found' })
    }
    const { key, handler, params } = match
    if (params) Object.assign(req, params)
    if (beforeRoute?.(req, res, key)) return

    try { await handler(req, res) }
    catch (e) {
      if (e?.clientGone) { log.warn(key, 'client went away mid-body:', e.message); return }
      if (e instanceof HttpError) {
        if (!res.headersSent) json(res, e.status, { error: e.message })
        return
      }
      if (handleError?.(e, req, res, key)) return
      log.error(key, e)
      if (!res.headersSent) json(res, 500, { error: 'server error' })
    }
  }
}

// Node's requestTimeout is one number for every route, and it is half an hour (server.js) for the
// sake of one: a video uploaded over a slow uplink. Every other request keeps node's old five
// minutes to finish sending its body — readBody has no timer of its own, and a trickled body on
// any route, the unauthenticated CSRF-exempt POSTs included, would otherwise hold its socket six
// times as long. The upload route lifts it (req.allowSlowBody) only once the session and the
// hourly budget have let the upload in; from there media.js's own idle timer takes over. The
// tests shorten it, as they do REMINDER_TICK_MS.
export const BODY_TIMEOUT_MS = Math.max(50, envNumber('BODY_TIMEOUT_MS', 300000) || 300000);

export function bodyDeadline(req) {
  if (req.complete) return;
  // The socket itself, not req: a route that answered without reading the body has finished its
  // response, and node has already closed req (a no-op to destroy again) while the body trickles
  // on. Only 'end' clears it — 'close' also fires at that early answer.
  const socket = req.socket;
  const timer = setTimeout(() => { if (!req.complete) socket.destroy(); }, BODY_TIMEOUT_MS);
  timer.unref();
  const clear = () => clearTimeout(timer);
  req.once('end', clear);
  req.allowSlowBody = clear;
}
