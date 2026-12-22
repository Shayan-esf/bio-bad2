import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto'
import { mkdirSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { envRaw } from '../../kernel/config.js'

const STRAVA = 'https://www.strava.com'
const query = req => new URL(req.url, 'http://localhost').searchParams
const failure = (status, code) => Object.assign(new Error(code), { status, code })
const connectionFile = (data, uid) => join(data, 'strava', createHash('sha256').update(String(uid)).digest('hex') + '.json')

export function removeStravaConnection(data, uid) {
  rmSync(connectionFile(data, uid), { force: true })
}

export function stravaRoutes({ json, readSession, DATA, ORIGIN, atomicWrite, db }) {
  const clientId = envRaw('STRAVA_CLIENT_ID')
  const secret = envRaw('STRAVA_CLIENT_SECRET')
  const configured = /^\d+$/.test(clientId ?? '') && !!secret
  const base = (envRaw('STRAVA_PUBLIC_URL') || ORIGIN).replace(/\/$/, '')
  const folder = join(DATA, 'strava')
  const key = createHash('sha256').update('biopad:strava:' + secret).digest()
  const filename = uid => connectionFile(DATA, uid)
  const pending = new Map()
  const queues = new Map()

  function read(uid) {
    let data
    try { data = JSON.parse(readFileSync(filename(uid), 'utf8')) }
    catch (error) { if (error.code === 'ENOENT') return null; throw error }
    const cipher = createDecipheriv('aes-256-gcm', key, Buffer.from(data.iv, 'hex'))
    cipher.setAAD(Buffer.from(String(uid)))
    cipher.setAuthTag(Buffer.from(data.tag, 'hex'))
    return JSON.parse(Buffer.concat([cipher.update(Buffer.from(data.value, 'hex')), cipher.final()]))
  }

  function save(uid, token) {
    const iv = randomBytes(12)
    const cipher = createCipheriv('aes-256-gcm', key, iv)
    cipher.setAAD(Buffer.from(String(uid)))
    const value = Buffer.concat([cipher.update(JSON.stringify(token)), cipher.final()])
    mkdirSync(folder, { recursive: true, mode: 0o700 })
    atomicWrite(filename(uid), JSON.stringify({ iv: iv.toString('hex'), tag: cipher.getAuthTag().toString('hex'), value: value.toString('hex') }), 0o600)
  }

  function queue(uid, operation) {
    const task = (queues.get(uid) || Promise.resolve()).catch(() => {}).then(operation)
    queues.set(uid, task)
    return task.finally(() => { if (queues.get(uid) === task) queues.delete(uid) })
  }

  async function remote(path, { token, form } = {}) {
    const response = await fetch(STRAVA + path, {
      method: form ? 'POST' : 'GET',
      headers: token ? { Authorization: 'Bearer ' + token } : undefined,
      body: form ? new URLSearchParams(form) : undefined,
      signal: AbortSignal.timeout(9000),
      redirect: 'error',
    })
    if (!response.ok) {
      const code = { 401: 'strava_authorization_expired', 403: 'strava_permission_required', 404: 'strava_activity_missing', 429: 'strava_rate_limit' }[response.status]
      if (path === '/oauth/token' && form?.grant_type === 'refresh_token' && response.status === 400) {
        throw failure(401, 'strava_authorization_expired')
      }
      throw failure(code ? response.status : 502, code || 'strava_unavailable')
    }
    return response.json()
  }

  async function exchange(form) {
    const token = await remote('/oauth/token', { form: { client_id: clientId, client_secret: secret, ...form } })
    if (!token.access_token || !token.refresh_token || !Number.isFinite(token.expires_at)) throw failure(502, 'strava_unavailable')
    return token
  }

  async function renewToken(uid) {
    const stored = read(uid)
    if (!stored) throw failure(409, 'strava_not_connected')
    if (stored.expires_at > Date.now() / 1000 + 60) return stored
    const fresh = await exchange({ grant_type: 'refresh_token', refresh_token: stored.refresh_token })
    if (!db.users.some(user => user.id === uid)) throw failure(401, 'strava_not_connected')
    const next = { ...stored, access_token: fresh.access_token, refresh_token: fresh.refresh_token, expires_at: fresh.expires_at }
    save(uid, next)
    return next
  }

  function currentToken(uid) {
    return queue(uid, () => renewToken(uid))
  }

  function userRoute(handler, required = true) {
    return async (req, res) => {
      const user = readSession(req)
      res.setHeader('Cache-Control', 'private, no-store')
      if (!user) return json(res, 401, { error: 'sign_in_required' })
      if (required && !configured) return json(res, 503, { error: 'strava_not_configured' })
      try { return json(res, 200, await handler(user.id, req)) }
      catch (error) { return json(res, error.status || 502, { error: error.code?.startsWith('strava_') ? error.code : 'strava_unavailable' }) }
    }
  }

  return {
    'GET /api/strava/status': userRoute(uid => ({ configured, connected: configured && !!read(uid) }), false),
    'POST /api/strava/connect': userRoute((uid, req) => {
      const now = Date.now()
      for (const [state, flow] of pending) {
        if (flow.expires < now || flow.uid === uid) pending.delete(state)
      }
      if (pending.size >= 1000) throw failure(429, 'strava_rate_limit')
      const state = randomBytes(32).toString('base64url')
      pending.set(state, { uid, native: /^Bearer /i.test(req.headers.authorization || ''), expires: now + 10 * 60000 })
      const params = new URLSearchParams({
        client_id: clientId, response_type: 'code', redirect_uri: base + '/api/strava/callback',
        approval_prompt: 'auto', scope: 'activity:read_all', state,
      })
      return { url: STRAVA + '/oauth/authorize?' + params }
    }),
    'GET /api/strava/callback': async (req, res) => {
      const params = query(req)
      const state = params.get('state')
      const flow = pending.get(state)
      if (flow) pending.delete(state)
      if (!configured || !flow || flow.expires < Date.now() || (!flow.native && readSession(req)?.id !== flow.uid)) {
        return json(res, 400, { error: 'strava_expired_connection' })
      }
      let result = 'denied'
      const code = params.get('code')
      const scopes = (params.get('scope') || '').split(',')
      // The authorized browser can be separate from the native app. The one-time state
      // belongs to the authenticated BioPad account that started the connection.
      if (code && scopes.some(scope => ['activity:read', 'activity:read_all'].includes(scope))) {
        try {
          await queue(flow.uid, async () => {
            const token = await exchange({ grant_type: 'authorization_code', code })
            if (!token.athlete?.id) throw failure(502, 'strava_unavailable')
            if (!db.users.some(user => user.id === flow.uid)) throw failure(401, 'strava_not_connected')
            save(flow.uid, { athleteId: token.athlete.id, access_token: token.access_token, refresh_token: token.refresh_token, expires_at: token.expires_at })
          })
          result = 'connected'
        } catch { result = 'failed' }
      }
      res.writeHead(303, { Location: base + '/#/strava?connection=' + result, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' })
      res.end()
    },
    'DELETE /api/strava/connection': userRoute(async uid => {
      for (const [state, flow] of pending) if (flow.uid === uid) pending.delete(state)
      return queue(uid, async () => {
        let token
        try { token = await renewToken(uid) } catch {}
        // Removing the local connection is always possible, including after external revocation.
        removeStravaConnection(DATA, uid)
        if (!token) return { connected: false, revoked: false }
        try {
          await remote('/oauth/deauthorize', { token: token.access_token, form: {} })
          return { connected: false, revoked: true }
        } catch { return { connected: false, revoked: false } }
      })
    }, false),
    'GET /api/strava/activities': userRoute(async (uid, req) => {
      const page = Math.max(1, Math.min(1000, Math.trunc(Number(query(req).get('page'))) || 1))
      const account = await currentToken(uid)
      const token = account.access_token
      const activities = await remote('/api/v3/athlete/activities?per_page=24&page=' + page, { token })
      if (!Array.isArray(activities)) throw failure(502, 'strava_unavailable')
      return { activities: activities.filter(activity => activity.athlete?.id === account.athleteId), hasMore: activities.length === 24 }
    }),
    'GET /api/strava/activity': userRoute(async (uid, req) => {
      const id = query(req).get('id') || ''
      if (!/^\d{1,20}$/.test(id)) throw failure(400, 'strava_activity_missing')
      const account = await currentToken(uid)
      const token = account.access_token
      const path = '/api/v3/activities/' + id
      const activity = await remote(path, { token })
      if (activity.athlete?.id !== account.athleteId) throw failure(404, 'strava_activity_missing')
      const streams = await remote(path + '/streams?keys=time,distance,latlng,altitude,heartrate,velocity_smooth,cadence,watts,temp,grade_smooth&key_by_type=true', { token })
        .catch(error => { if ([403, 404].includes(error.status)) return {}; throw error })
      return { activity, streams }
    }),
  }
}
