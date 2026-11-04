#!/usr/bin/env node
// Local runner: one Node HTTP server in front of the Vercel functions, so `npm run dev` exercises
// the real handlers without installing the Vercel CLI. Not part of the deployment — Vercel calls
// the files under api/ directly.
//
//   npm run dev            # http://localhost:3000
//   curl -X POST localhost:3000/api/webhook -H 'X-Telegram-Bot-Api-Secret-Token: …' -d '{…}'
//   curl 'localhost:3000/api/cron/reminders?key=…'

import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(here, '..')
loadEnvFile(path.join(root, '.env.local'))
loadEnvFile(path.join(root, '.env'))

// Route → the module Vercel would invoke. Adding a function means adding a line here too; the
// dev server is a convenience, not the deployment contract.
const ROUTES = {
  '/api/webhook': '../api/webhook.js',
  '/api/ingest': '../api/ingest.js',
  '/api/cron/reminders': '../api/cron/reminders.js',
  '/api/cron/expiry': '../api/cron/expiry.js',
  '/api/cron/announcements': '../api/cron/announcements.js',
  '/api/cron/remarketing': '../api/cron/remarketing.js',
  '/api/cron/refresh': '../api/cron/refresh.js'
}

const PORT = Number(process.env.PORT) || 3000

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x')
  const target = ROUTES[url.pathname]
  if (!target) {
    res.statusCode = 404
    res.setHeader('content-type', 'application/json')
    return res.end(JSON.stringify({ error: 'not found', routes: Object.keys(ROUTES) }))
  }
  try {
    const { default: handler } = await import(new URL(target, import.meta.url).href)
    await handler(req, res)
  } catch (error) {
    console.error('dev server:', error)
    if (!res.writableEnded) {
      res.statusCode = 500
      res.setHeader('content-type', 'application/json')
      res.end(JSON.stringify({ error: error.message }))
    }
  }
})

server.listen(PORT, () => {
  console.log(`telegram-bot dev on http://localhost:${PORT}`)
  for (const route of Object.keys(ROUTES)) console.log(`  ${route}`)
})

function loadEnvFile(file) {
  if (!fs.existsSync(file)) return
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)$/.exec(line)
    if (!m) continue
    if (process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
}