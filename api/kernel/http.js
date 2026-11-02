/* Request and response helpers shared by every route handler.
 *
 * These have no instance state: the body limit is passed in, and a response is written straight
 * onto `res`. Keeping them here means a route module can be lifted out of server.js without
 * carrying a copy of the JSON writer with it.
 */

import { envNumber } from './config.js'

export function json(res, code, obj, extraHeaders) {
  const body = JSON.stringify(obj)
  res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...(extraHeaders || {}) })
  res.end(body)
}

/* A provider that never answers is a spinner the user cannot escape: fetch() has no deadline of its
   own, so the handler waits for the operating system's TCP timeout, which is minutes. The default is
   the 45 seconds the assistant's provider client already used, so nothing that answers today fails
   tomorrow; AI_FETCH_TIMEOUT_MS overrides it for an instance behind a slower proxy.
   A caller that already carries a signal — the assistant's stream, which aborts when the browser
   closes the response — keeps its own. */
export async function fetchWithDeadline(url, options = {}, timeoutMs = envNumber('AI_FETCH_TIMEOUT_MS', 45000)) {
  // A value that is not a positive number would reach setTimeout as NaN and abort on the next tick.
  const ms = Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : 45000
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(new Error(`provider did not answer in ${ms}ms`)), ms)
  try {
    return await fetch(url, { ...options, signal: options.signal || controller.signal })
  } finally {
    clearTimeout(timer)
  }
}

// A request the caller got wrong. The catch-all at the bottom answers it with this status and
// message and does not log it: three of the routes below are reachable without a session, and a
// stack trace per malformed body would let anyone fill the container log with noise that looks
// like a crash. Anything else that escapes a handler is still a real 500 and still logged.
export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status }
}

export function readBody(req, maxLimit) {
  return new Promise((resolve, reject) => {
    let size = 0, over = false; const chunks = []
    req.on('data', d => {
      size += d.length
      if (over) {
        // The 413 is already on its way. The rest of the upload is read and thrown away rather
        // than the socket destroyed under it: closing with unread bytes on the wire makes the
        // kernel send a reset, and a client (node's own http client included) that hits the
        // reset before it has parsed the answer reports a dropped connection instead of the
        // 413. A client that keeps streaming past twice the cap is not a mistaken one, and is
        // cut off.
        if (size > 2 * maxLimit) req.destroy()
        return
      }
      if (size > maxLimit) {
        over = true; chunks.length = 0
        reject(new HttpError(413, 'body too large'))
        return
      }
      chunks.push(d)
    })
    req.on('end', () => {
      if (over) return
      if (!chunks.length) return resolve({})
      let body
      try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')) }
      catch { return reject(new HttpError(400, 'invalid json')) }
      // Every handler reads fields off the result, so a JSON `null`, string, number or array is
      // as much a client mistake as unparseable text — refused once here rather than dereferenced
      // (and turned into a TypeError) in each route.
      if (!body || typeof body !== 'object' || Array.isArray(body)) return reject(new HttpError(400, 'invalid json'))
      resolve(body)
    })
    // A browser hanging up mid-body — which is what pagehide does to an in-flight sync — is not
    // the caller getting a request wrong, it is nobody being left to answer. Marked so the
    // catch-all at the bottom says one line instead of a stack trace and a 500 into a dead socket.
    req.on('error', e => reject(Object.assign(e, { clientGone: true })))
  })
}
