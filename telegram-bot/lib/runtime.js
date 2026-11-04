// Shared wiring for every Vercel function: config, Supabase store, Telegram client, handler.
// Lives under lib/ rather than api/ so Vercel does not try to serve it as an endpoint.
//
// Each function is its own cold process, so this is called per invocation and caches nothing across
// requests — which is what makes an env change take effect on the next call, not the next deploy.

import { createClient } from '@supabase/supabase-js'
import { loadConfig } from './config.js'
import { createStore } from './supabase.js'
import { createTelegram } from './telegram.js'
import { createAuth } from './auth.js'
import { createAdmin } from './admin.js'
import { createHandler } from './handler.js'

/**
 * Builds the whole graph for one invocation.
 * @param {{ createClientImpl?: Function, fetchImpl?: typeof fetch, env?: object }} [overrides]
 *   Tests pass fakes; production passes nothing.
 */
export function createRuntime({ createClientImpl = createClient, fetchImpl = globalThis.fetch, env = process.env } = {}) {
  const config = loadConfig(env)
  const store = createStore({
    url: config.supabaseUrl,
    serviceKey: config.supabaseKey,
    createClient: createClientImpl
  })
  const telegram = createTelegram({ token: config.telegramToken, fetch: fetchImpl })
  const auth = createAuth({ store })
  const admin = createAdmin({ store })
  const handler = createHandler({ store, auth, admin })
  return { config, store, telegram, auth, admin, handler }
}

/** The JSON reply every Vercel function returns; never cached. */
export const json = (res, status, body) => {
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.end(JSON.stringify(body))
}

/** Reads and parses a request body, bounded so a malformed caller cannot exhaust memory. */
export async function readJsonBody(req, limit = 256 * 1024) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > limit) throw new Error('body too large')
    chunks.push(chunk)
  }
  if (!chunks.length) return null
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}

/**
 * Vercel's Node functions hand the body over already parsed when the content-type is JSON, and
 * leave it on the stream otherwise. Both shapes arrive here, and a test can pass either.
 */
export async function bodyOf(req) {
  if (req.body !== undefined && req.body !== null) {
    return typeof req.body === 'string' ? JSON.parse(req.body) : req.body
  }
  return readJsonBody(req)
}