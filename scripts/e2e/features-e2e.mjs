#!/usr/bin/env node
/* End-to-end smoke & feature test suite using real Chromium (playwright-core)
   against an isolated temporary API server + live Vite dev server.
   Catches runtime exceptions, ErrorBoundary crashes, broken lazy chunks,
   console errors, failed API requests, and core user-flow regressions. */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import net from 'node:net'
import { spawn } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..', '..')
const API_DIR = path.join(ROOT, 'api')
const FE_DIR = path.join(ROOT, 'frontend')

const PW_PATH = path.join(ROOT, 'video-studio', 'node_modules', 'playwright-core', 'index.mjs')
const { chromium } = await import(pathToFileURL(PW_PATH).href)

const FEATURE_ROUTES = [
  // Core
  '/home',
  '/streak',
  '/profile',
  '/notifications',
  '/checkin',
  '/membership',
  '/plan',
  '/workout',
  '/stats',
  '/history',
  '/library',
  '/muscles',
  '/structural-balance',
  '/progress-photos',
  '/measurements',
  '/weight-trend',
  '/workout-burn',
  '/daily-note',
  // Nutrition & Care
  '/nutrition',
  '/nutrition-care',
  '/diet-plan',
  '/calories',
  '/recipes',
  '/nutrition-analytics',
  '/hydration',
  '/caffeine',
  '/fasting',
  '/temptations',
  '/glp1',
  // Health
  '/health',
  '/health/scores',
  '/sleep',
  '/sleep/manual',
  '/steps',
  '/heart',
  '/blood-oxygen',
  '/skin-temperature',
  '/fat-burn',
  '/womens',
  '/readiness',
  // Programs, Tools, Content, AI
  '/home-programs',
  '/pain-relief',
  '/tools',
  '/challenges',
  '/thirty-day-challenges',
  '/video-courses',
  '/articles',
  '/assistant',
  '/marketplace',
  '/subscription/plans',
  // Shop, Solar, Coaches, Settings, Addons
  '/shop',
  '/shop/orders',
  '/solar',
  '/solar/services',
  '/coaches',
  '/referral',
  '/strava',
  '/gym-portal',
  '/settings',
  '/settings/account',
  '/settings/units',
  '/settings/sounds',
  '/settings/sync',
  '/settings/subscription',
]

function getFreePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer()
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address()
      s.close(() => resolve(port))
    })
    s.on('error', reject)
  })
}

async function waitForHttp(url, timeoutMs = 30000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url)
      if (r.status > 0) return true
    } catch {}
    await new Promise(r => setTimeout(r, 250))
  }
  throw new Error(`Timed out waiting for ${url}`)
}

function killTree(proc) {
  if (!proc || proc.killed || !proc.pid) return
  if (process.platform === 'win32') {
    spawn('taskkill', ['/pid', String(proc.pid), '/f', '/t'], { stdio: 'ignore' })
  } else {
    try { proc.kill('SIGTERM') } catch {}
  }
}

async function rmDirRetry(dir) {
  for (let i = 0; i < 10; i++) {
    try {
      fs.rmSync(dir, { recursive: true, force: true })
      return
    } catch {
      await new Promise(r => setTimeout(r, 300))
    }
  }
}

const IGNORED_CONSOLE_RE = [
  /Failed to load resource.*favicon/i,
  /service.?worker/i,
  /download the React DevTools/i,
  /PostHog/i,
  /Manifest/i,
  /was preloaded using link preload/i,
  /ERR_ABORTED/i,
]

async function main() {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'opengym-e2e-'))
  const apiPort = await getFreePort()
  const fePort = await getFreePort()
  const apiUrl = `http://127.0.0.1:${apiPort}`
  const feUrl = `http://127.0.0.1:${fePort}`

  let apiProc = null
  let feProc = null
  let browser = null

  const cleanup = async () => {
    try { if (browser) await browser.close() } catch {}
    killTree(feProc)
    killTree(apiProc)
    await new Promise(r => setTimeout(r, 500))
    await rmDirRetry(dataDir)
  }

  try {
    console.log(`[e2e] Starting isolated API on ${apiUrl} (DATA_DIR=${dataDir})`)
    const ddinterDir = path.join(ROOT, 'data', 'ddinter')
    apiProc = spawn(process.execPath, ['server.js'], {
      cwd: API_DIR,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: {
        ...process.env,
        PORT: String(apiPort),
        DATA_DIR: dataDir,
        ORIGIN: feUrl,
        RP_ID: '127.0.0.1',
        PASSWORD_LOGIN: '1',
        ALLOW_GUEST: '1',
        INVITE_ONLY: '0',
        MEDIA_UPLOADS: '1',
        COACH_DISABLED: '1',
        ANTI_CRAWL: '0',
        POSTHOG_KEY: '',
        ...(fs.existsSync(ddinterDir) ? { DDINTER_CSV_DIR: ddinterDir } : {}),
      },
    })
    let apiLog = ''
    apiProc.stdout.on('data', d => { apiLog += d.toString() })
    apiProc.stderr.on('data', d => { apiLog += d.toString() })

    await waitForHttp(`${apiUrl}/api/health`, 25000)
    console.log('[e2e] API is ready.')

    console.log(`[e2e] Starting Vite server on ${feUrl}`)
    const viteBin = path.join(FE_DIR, 'node_modules', 'vite', 'bin', 'vite.js')
    const usePreview = fs.existsSync(path.join(FE_DIR, 'dist', 'index.html')) && !process.argv.includes('--dev')
    const viteArgs = usePreview
      ? [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(fePort), '--strictPort']
      : [viteBin, '--host', '127.0.0.1', '--port', String(fePort), '--strictPort']
    console.log(`[e2e] Mode: ${usePreview ? 'production preview (dist/)' : 'dev server'}`)
    feProc = spawn(process.execPath, viteArgs, {
      cwd: FE_DIR,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: {
        ...process.env,
        API_TARGET: apiUrl,
        API_ORIGIN: feUrl,
      },
    })
    let feLog = ''
    feProc.stdout.on('data', d => { feLog += d.toString() })
    feProc.stderr.on('data', d => { feLog += d.toString() })

    await waitForHttp(feUrl, 30000)
    console.log('[e2e] Frontend is ready.')

    const candidateExes = [
      chromium.executablePath(),
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
      'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    ]
    const exePath = candidateExes.find(p => p && fs.existsSync(p))
    console.log(`[e2e] Launching browser: ${exePath || 'default playwright chromium'}`)
    browser = await chromium.launch({
      headless: true,
      executablePath: exePath,
      args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--no-proxy-server', '--proxy-bypass-list=*'],
    })
    const context = await browser.newContext({
      viewport: { width: 430, height: 932 },
      locale: 'fa-IR',
    })
    const page = await context.newPage()
    page.setDefaultTimeout(30000)

    let currentScope = 'boot'
    const pageErrors = []
    const consoleErrors = []
    const badResponses = []

    page.on('pageerror', err => {
      pageErrors.push({ scope: currentScope, message: err.message, stack: (err.stack || '').split('\n').slice(0, 3).join(' | ') })
    })
    page.on('console', msg => {
      if (msg.type() !== 'error') return
      const txt = msg.text()
      if (IGNORED_CONSOLE_RE.some(re => re.test(txt))) return
      consoleErrors.push({ scope: currentScope, text: txt.slice(0, 300) })
    })
    page.on('response', res => {
      const status = res.status()
      const url = res.url()
      if (status < 400) return
      if (url.includes('favicon') || url.includes('manifest') || url.endsWith('.woff2')) return
      // Ignore expected 401 on initial unauthenticated session probe
      if (status === 401 && /\/api\/(auth\/me|me|session|data|sync)/.test(url)) return
      badResponses.push({ scope: currentScope, status, url: url.replace(feUrl, '') })
    })

    // 1. Boot & Login Screen
    console.log('\n[e2e] 1. Loading app root...')
    await page.goto(feUrl, { waitUntil: 'domcontentloaded', timeout: 60000 })
    await page.waitForFunction(() => (document.getElementById('root')?.innerText?.trim()?.length || 0) > 0, { timeout: 45000 }).catch(() => {})
    await page.waitForTimeout(1500)
    const bootText = await page.evaluate(() => document.body.innerText.trim())
    if (!bootText.length) throw new Error('App root rendered completely empty screen!')
    console.log('[e2e] Boot OK (text length:', bootText.length, ')')

    // 2. Test real signup + session auth flow via API + reload so we run all features signed in
    currentScope = 'auth-signup'
    console.log('[e2e] 2. Signing up test user via POST /api/register/password...')
    const signupStatus = await page.evaluate(async () => {
      const r = await fetch('/api/register/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'E2E Tester',
          email: 'e2e@example.test',
          password: 'StrongTestPassword!2026',
        }),
      })
      return { status: r.status, body: await r.text() }
    })
    console.log('[e2e] Signup result:', signupStatus.status, signupStatus.body.slice(0, 140))
    if (signupStatus.status !== 200 && signupStatus.status !== 201) {
      throw new Error(`Signup failed: ${signupStatus.status} ${signupStatus.body}`)
    }

    // Mark intro/questionnaire/changelog done so route checks hit the actual feature pages
    await page.evaluate(() => {
      try {
        localStorage.setItem('og_intro_done', '1')
        localStorage.setItem('og_questionnaire_done', '1')
        localStorage.setItem('og_changelog_seen', '99.99.99')
        localStorage.setItem('opengym_intro_seen', '1')
        localStorage.setItem('opengym_onboarding_done', '1')
        for (const k of Object.keys(localStorage)) {
          if (/intro|onboard|welcome|questionnaire/i.test(k)) {
            localStorage.setItem(k, '1')
          }
        }
      } catch {}
    })

    // Full reload so the app boots with the authenticated session cookie
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 })
    await page.waitForFunction(() => !!document.querySelector('nav, [role="tablist"], .tabbar') || /خانه|برنامه|تمرین|تنظیمات|امروز/.test(document.body.innerText), { timeout: 20000 }).catch(() => {})
    await page.waitForTimeout(1000)

    const afterAuth = await page.evaluate(async () => {
      let me = null
      try {
        const r = await fetch('/api/me')
        me = { status: r.status, body: (await r.text()).slice(0, 120) }
      } catch (e) { me = { err: e.message } }
      return {
        hash: window.location.hash,
        me,
        text: document.body.innerText.replace(/\s+/g, ' ').slice(0, 160),
        hasTabBar: !!document.querySelector('nav, [role="tablist"], .tabbar'),
      }
    })
    console.log('[e2e] Post-auth state:', JSON.stringify(afterAuth))

    // 3. Visit every feature route & verify no crash / blank / ErrorBoundary
    console.log(`\n[e2e] 3. Sweeping ${FEATURE_ROUTES.length} feature routes...`)
    const routeResults = []
    for (const route of FEATURE_ROUTES) {
      currentScope = route
      const beforePageErr = pageErrors.length
      const beforeConsoleErr = consoleErrors.length
      const beforeHttpErr = badResponses.length

      try {
        await page.evaluate(r => { window.location.hash = '#' + r }, route)
        await page.waitForTimeout(700)
        // Wait briefly for lazy chunk suspense fallback ("…") to settle
        await page.waitForFunction(() => {
          const root = document.getElementById('root')
          if (!root) return false
          const busy = root.querySelector('[aria-busy="true"]')
          return !busy && root.innerText.trim().length > 0
        }, { timeout: 10000 }).catch(() => {})
        await page.waitForTimeout(250)

        const check = await page.evaluate(() => {
          const root = document.getElementById('root')
          const text = root ? root.innerText.trim() : ''
          const hasBoundary = /مشکلی پیش آمد|خطایی رخ داد|Something went wrong|Unexpected error/i.test(text)
          const hash = window.location.hash
          return { textLen: text.length, hasBoundary, hash, sample: text.replace(/\s+/g, ' ').slice(0, 90) }
        })

        const newPageErrs = pageErrors.slice(beforePageErr)
        const newConsoleErrs = consoleErrors.slice(beforeConsoleErr)
        const newHttpErrs = badResponses.slice(beforeHttpErr)
        const ok =
          check.textLen > 0 &&
          !check.hasBoundary &&
          newPageErrs.length === 0 &&
          newConsoleErrs.length === 0 &&
          newHttpErrs.every(e => e.status < 500)

        routeResults.push({
          route,
          ok,
          hash: check.hash,
          textLen: check.textLen,
          hasBoundary: check.hasBoundary,
          pageErrs: newPageErrs.length,
          consoleErrs: newConsoleErrs.length,
          http4xx: newHttpErrs.filter(e => e.status >= 400 && e.status < 500).length,
          http5xx: newHttpErrs.filter(e => e.status >= 500).length,
        })
        const mark = ok ? 'PASS' : 'FAIL'
        if (!ok) {
          console.log(`  [${mark}] ${route} -> hash=${check.hash} len=${check.textLen} boundary=${check.hasBoundary} pageErr=${newPageErrs.length} conErr=${newConsoleErrs.length} 4xx=${newHttpErrs.filter(e => e.status < 500).length} 5xx=${newHttpErrs.filter(e => e.status >= 500).length}`)
        }
      } catch (err) {
        routeResults.push({ route, ok: false, error: err.message })
        console.log(`  [FAIL] ${route} -> exception: ${err.message}`)
      }
    }

    // 4. Interactive API-backed smoke checks (read + write/read/delete round-trips) from inside browser context
    currentScope = 'interactive-apis'
    console.log('\n[e2e] 4. Running live API-backed feature & CRUD checks from browser...')
    const apiChecks = await page.evaluate(async () => {
      const out = []
      const checkGet = async (name, url) => {
        try {
          const r = await fetch(url)
          const txt = await r.text()
          out.push({ name, status: r.status, bytes: txt.length, ok: r.status === 200 })
        } catch (e) {
          out.push({ name, status: 0, error: e.message, ok: false })
        }
      }

      const reads = [
        ['GET /api/config', '/api/config'],
        ['GET /api/version', '/api/version'],
        ['GET /api/exercises', '/api/exercises'],
        ['GET /api/calorie/categories', '/api/calorie/categories'],
        ['GET /api/calorie/foods?q=برنج', '/api/calorie/foods?q=' + encodeURIComponent('برنج')],
        ['GET /api/recipes', '/api/recipes'],
        ['GET /api/health-metrics/summary', '/api/health-metrics/summary'],
        ['GET /api/badges', '/api/badges'],
        ['GET /api/goals/summary', '/api/goals/summary'],
        ['GET /api/goals/hydration-target', '/api/goals/hydration-target'],
        ['GET /api/shop/orders', '/api/shop/orders'],
        ['GET /api/diet/plan', '/api/diet/plan'],
        ['GET /api/membership', '/api/membership'],
      ]
      for (const [name, url] of reads) await checkGet(name, url)

      // CRUD round-trip: Shop shipping address PUT -> GET
      try {
        const putAddr = await fetch('/api/shop/address', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            recipientName: 'E2E User',
            phone: '09123456789',
            province: 'تهران',
            city: 'تهران',
            address: 'خیابان آزادی پلاک ۱۲',
            postalCode: '1234567890',
          }),
        })
        const getOrders = await fetch('/api/shop/orders')
        const ordersJson = await getOrders.json().catch(() => null)
        out.push({
          name: 'CRUD /api/shop/address PUT->GET',
          status: putAddr.status,
          bytes: JSON.stringify(ordersJson?.address || {}).length,
          ok: putAddr.status === 200 && getOrders.status === 200 && ordersJson?.address?.city === 'تهران',
        })
      } catch (e) {
        out.push({ name: 'CRUD /api/shop/address PUT->GET', status: 0, error: e.message, ok: false })
      }

      // CRUD round-trip: Diet Plan POST -> GET -> DELETE
      try {
        const postDiet = await fetch('/api/diet/plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: 'E2E Test Plan', goal: 'maintenance', calories: 2200, days: [] }),
        })
        const getDiet = await fetch('/api/diet/plan')
        const dietJson = await getDiet.json().catch(() => null)
        const delDiet = await fetch('/api/diet/plan', { method: 'DELETE' })
        out.push({
          name: 'CRUD /api/diet/plan POST->GET->DELETE',
          status: postDiet.status,
          bytes: JSON.stringify(dietJson || {}).length,
          ok: postDiet.status === 200 && getDiet.status === 200 && delDiet.status === 200,
        })
      } catch (e) {
        out.push({ name: 'CRUD /api/diet/plan POST->GET->DELETE', status: 0, error: e.message, ok: false })
      }

      // CRUD round-trip: Membership POST -> GET -> DELETE
      try {
        const postMem = await fetch('/api/membership', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ gymName: 'E2E Gym', startDate: '2026-01-01', endDate: '2027-01-01' }),
        })
        const getMem = await fetch('/api/membership')
        const memJson = await getMem.json().catch(() => null)
        const delMem = await fetch('/api/membership', { method: 'DELETE' })
        out.push({
          name: 'CRUD /api/membership POST->GET->DELETE',
          status: postMem.status,
          bytes: JSON.stringify(memJson || {}).length,
          ok: postMem.status === 200 && getMem.status === 200 && delMem.status === 200,
        })
      } catch (e) {
        out.push({ name: 'CRUD /api/membership POST->GET->DELETE', status: 0, error: e.message, ok: false })
      }

      // CRUD round-trip: State sync PUT /api/data -> GET /api/data
      try {
        const getBefore = await fetch('/api/data')
        const before = await getBefore.json().catch(() => ({}))
        const baseState = before?.state || {}
        const nextState = {
          ...baseState,
          _ts: Date.now(),
          routines: [{ id: 'e2e_r1', name: 'E2E Push Day', ex: [{ id: 'bench', sets: 3, reps: 10 }] }],
        }
        const putData = await fetch('/api/data', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ state: nextState }),
        })
        const getAfter = await fetch('/api/data')
        const after = await getAfter.json().catch(() => ({}))
        const found = (after?.state?.routines || []).some(r => r.id === 'e2e_r1')
        out.push({
          name: 'CRUD /api/data PUT->GET (routine sync)',
          status: putData.status,
          bytes: JSON.stringify(after?.state?.routines || []).length,
          ok: putData.status === 200 && getAfter.status === 200 && found,
        })
      } catch (e) {
        out.push({ name: 'CRUD /api/data PUT->GET (routine sync)', status: 0, error: e.message, ok: false })
      }

      return out
    })
    for (const c of apiChecks) {
      console.log(`  [${c.ok ? 'PASS' : 'FAIL'}] ${c.name} -> status=${c.status} bytes=${c.bytes ?? 0}${c.error ? ' err=' + c.error : ''}`)
    }

    // 5. Summary
    const passedRoutes = routeResults.filter(r => r.ok).length
    const failedRoutes = routeResults.filter(r => !r.ok)
    console.log('\n================ E2E SUMMARY ================')
    console.log(`Routes: ${passedRoutes}/${routeResults.length} PASS, ${failedRoutes.length} FAIL`)
    console.log(`API checks: ${apiChecks.filter(c => c.ok).length}/${apiChecks.length} PASS`)
    console.log(`Page errors (uncaught): ${pageErrors.length}`)
    if (pageErrors.length) {
      for (const e of pageErrors.slice(0, 20)) console.log(`  [pageerror @ ${e.scope}] ${e.message}`)
    }
    console.log(`Console errors: ${consoleErrors.length}`)
    if (consoleErrors.length) {
      for (const e of consoleErrors.slice(0, 20)) console.log(`  [console.error @ ${e.scope}] ${e.text}`)
    }
    console.log(`HTTP 4xx/5xx responses: ${badResponses.length}`)
    if (badResponses.length) {
      for (const e of badResponses.slice(0, 30)) console.log(`  [HTTP ${e.status} @ ${e.scope}] ${e.url}`)
    }
    console.log('=============================================')

    if (failedRoutes.length || pageErrors.length || apiChecks.some(c => !c.ok)) {
      process.exitCode = 1
    }
  } finally {
    await cleanup()
  }
}

main().catch(err => {
  console.error('[e2e] FATAL:', err)
  process.exit(1)
})
