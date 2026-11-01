/* Request and response helpers shared by every route handler.
 *
 * These have no instance state: the body limit is passed in, and a response is written straight
 * onto `res`. Keeping them here means a route module can be lifted out of server.js without
 * carrying a copy of the JSON writer with it.
 */

export function json(res, code, obj, extraHeaders) {
  const body = JSON.stringify(obj)
  res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...(extraHeaders || {}) })
  res.end(body)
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
