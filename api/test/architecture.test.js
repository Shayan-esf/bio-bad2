/* Phase 0's architecture guardrails. The rules below are about the layout the later phases are
   moving towards, so they activate themselves when `modules/` appears instead of failing today
   on a directory that does not exist yet. Route uniqueness is already pinned by
   test/route-inventory.test.js. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const API = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const MODULES = path.join(API, 'modules')
const MODULES_EXIST = fs.existsSync(MODULES)
const WHEN_MODULES_EXIST = MODULES_EXIST ? false : 'modules/ does not exist yet — activated when phase 1 creates it'

function sourceFiles(dir) {
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...sourceFiles(full))
    else if (/\.(?:c|m)?js$/.test(entry.name)) out.push(full)
  }
  return out
}

/* Every file under modules/ that still opens the filesystem itself, and why the rule looks the
   other way for it. Phase 5's legacy folders came with their own file access; Phase 7.1 moved the
   per-profile documents behind store/document.js, so what is left is either a read of something
   that is not instance state, a privacy erase, or a site a later phase has already been promised.
   `readOnly` is not a label the guard takes on trust: a file listed as read-only fails the moment
   it writes. A file under modules/ that is not on this list may not import fs at all, and a site
   that does move behind store/ has to be pruned here before the suite goes green again. */
const FS_ALLOWLIST = new Map([
  ['modules/calories/csv-parse.js', { readOnly: true, why: 'the packaged CSVs shipped in the image beside the code that parses them — rule 1' }],
  ['modules/coach/adapters/claude.js', { readOnly: true, why: 'reads its own package.json for the CLI version — rule 1' }],
  ['modules/coach/adapters/spawn.js', { readOnly: true, why: 'reads /etc/passwd for the uid the runtime drops to — the system, not instance state' }],
  ['modules/diet/templates-store.js', { readOnly: true, why: 'existsSync in the seed-on-first-read branch; the bytes go through store/document.js' }],
  ['modules/supplements/stacks-store.js', { readOnly: true, why: 'existsSync in the seed-on-first-read branch; the bytes go through store/document.js' }],
  ['modules/coach/handle.js', { readOnly: true, why: 'reads DATA/secret, the boot key — the same read kernel/boot-secrets.js wraps, and one a later pass can fold' }],
  ['modules/assistant/rag/reader-state.js', { readOnly: true, why: 'reads a state file handed to it by path — store/state.js is where that read would move' }],
  ['modules/health/store.js', { readOnly: false, why: 'the privacy erase answers (un)purged from existsSync + unlinkSync — the documented exception' }],
  ['modules/vision/store.js', { readOnly: false, why: 'the same erase, clearing one profile\'s vision history' }],
  ['modules/coach/config.js', { readOnly: false, why: 'the per-profile credential erase answers true/false, and the DATA/secret read sits beside it' }],
  ['modules/coach/jobs.js', { readOnly: true, why: 'the queue reads state files and sweeps its own records at boot; the sandbox writes moved to sandbox.js' }],
  ['modules/coach/sandbox.js', { readOnly: false, why: 'the Coach sandbox — mkdtemp/chmod/chown/rm in the OS temp dir, one directory per spawned job' }],
  ['modules/calories/routes.js', { readOnly: false, why: 'reads the packaged food files and appends to the crowdsourced barcode one beside them; the append goes through durable.js, so only the folder creation is still its own' }],
  ['modules/medication/ddinter.js', { readOnly: true, why: 'streams the packaged read-only DDInter CSV interaction dataset — rule 1' }],
  ['modules/push/fcm.js', { readOnly: true, why: 'reads the operator-configured FCM service-account JSON file once at startup — rule 1' }],
  ['modules/recipes/index.js', { readOnly: true, why: 'reads the packaged read-only recipe catalog and steps CSV/JSON — rule 1' }],
  ['modules/strava/routes.js', { readOnly: false, why: 'per-user AES-256-GCM encrypted OAuth token store (mode 0o600 via atomicWrite) — candidate to move behind store/document.js' }],
  ['modules/workouts/mets-engine.js', { readOnly: true, why: 'reads the packaged read-only MET compendium file — rule 1' }],
])

/* Comment lines are not calls: jobs.js explains a leak in prose and names fs.rmSync while doing it. */
function codeLines(src) {
  return src.split(/\r?\n/).filter(line => !/^\s*(?:\/\/|\*|\/\*)/.test(line))
}

const WRITE_CALL = /fs\.(?:writeFileSync|appendFileSync|mkdirSync|rmSync|rmdirSync|unlinkSync|renameSync|chmodSync|chownSync|symlinkSync|linkSync|copyFileSync|truncateSync|openSync|createWriteStream)\b/

test('modules never import fs directly — storage belongs behind store/, except by name', { skip: WHEN_MODULES_EXIST }, () => {
  for (const file of sourceFiles(MODULES)) {
    const rel = path.relative(API, file).split(path.sep).join('/')
    const src = fs.readFileSync(file, 'utf8')
    const importsFs = /from\s+['"](?:node:)?fs['"]/.test(src)
    const listed = FS_ALLOWLIST.get(rel)
    if (!importsFs) {
      assert.ok(!listed, `${rel} is on the fs allowlist but no longer imports fs — prune the entry (${listed ? listed.why : ''})`)
      continue
    }
    assert.ok(listed, `${rel} imports fs — put file access in store/, or name the reason in the allowlist`)
    if (listed.readOnly) {
      const offending = codeLines(src).filter(line => WRITE_CALL.test(line))
      assert.deepEqual(
        offending,
        [],
        `${rel} is listed read-only (${listed.why}) but writes: ${offending.map(l => l.trim()).join(' | ')}`
      )
    }
  }
})

test('route modules never import server.js — the entry point wires modules, not the reverse', { skip: WHEN_MODULES_EXIST }, () => {
  for (const file of sourceFiles(MODULES)) {
    const src = fs.readFileSync(file, 'utf8')
    assert.ok(
      !/from\s+['"][^'"]*server\.js['"]/.test(src),
      `${path.relative(API, file)} imports server.js — that is a cycle`
    )
  }
})

/* P7.4: a feature owns its routes, its logic and its files, so it may not reach into a sibling —
   the only place allowed to know that two features fit together is server.js, which hands one
   feature the other's answer as a plain function (`readHealthStore` in the assistant's bag is the
   shape). The exception is a packaged asset several features reason over the same way: it is
   named here, so adding a second one is a decision written down rather than an import that looks
   harmless. Like the fs allowlist, an entry that nobody uses any more has to be pruned. */
const SHARED_ASSETS = new Map([
  ['modules/exercises/library.js', 'the exercise catalogue — generated from the frontend dataset, read-only, and the Coach, the assistant and the exercises routes all speak the same exercise ids'],
  ['modules/video-courses/lib.js', 'the course record shape and its redaction — the member catalog, the coach studio and the admin console must agree on it, or one of them leaks a paid video URL'],
  ['modules/coach/account-profile.js', 'shared coach account profile projection used by account and admin/subscriptions — candidate for routeDeps injection'],
  ['modules/push/policy.js', 'shared push notification policy constants used by content and admin/content'],
  ['modules/sales/ledger.js', 'shared sales ledger reader used by admin sales-sources'],
  ['modules/strava/routes.js', 'removeStravaConnection helper called during admin user purge — candidate for routeDeps injection'],
  ['modules/medication/intake-store.js', 'medication intake purge helper called during admin user purge — candidate for routeDeps injection'],
  ['modules/recipes/index.js', 'recipe search/lookup used by assistant local nutrition intents'],
  ['modules/recipes/engine.js', 'recipe calculation engine shared with calories csv-parse'],
  ['modules/workouts/mets-engine.js', 'MET lookup engine used by assistant RAG user-data-reader'],
  ['modules/calories/csv-parse.js', 'shared food CSV parser used by recipes module'],
  ['modules/calories/food-index.js', 'shared food index used by recipes and workouts mets-engine'],
  ['modules/membership/store.js', 'membership store reader used by push engine — candidate for routeDeps injection'],
])

test('a feature never imports a sibling feature — the entry point is the only place they meet', { skip: WHEN_MODULES_EXIST }, () => {
  const offenders = []
  const used = new Set()
  for (const file of sourceFiles(MODULES)) {
    const rel = path.relative(API, file).split(path.sep).join('/')
    const own = rel.split('/')[1]
    for (const match of fs.readFileSync(file, 'utf8').matchAll(/from\s+['"](\.[^'"]+)['"]/g)) {
      const target = path.relative(API, path.resolve(path.dirname(file), match[1])).split(path.sep).join('/')
      if (!target.startsWith('modules/')) continue            // a root library, not a feature
      const other = target.split('/')[1]
      if (other === own) continue                               // inside its own folder
      if (SHARED_ASSETS.has(target)) { used.add(target); continue }
      offenders.push(`${rel} -> ${target}`)
    }
  }
  assert.deepEqual(offenders, [], `a feature reaches into another feature: ${offenders.join(', ')}`)
  for (const [asset, why] of SHARED_ASSETS) {
    assert.ok(used.has(asset), `${asset} is on the shared-asset list (${why}) but no feature imports it any more — prune the entry`)
  }
})

/* P7.2: the environment has one window. A module that reads `process.env` itself is a second
   spelling of the same default, and one that writes it changes what code nobody asked about sees.
   kernel/config.js is that window; every other caller asks it — read at call time, so a test that
   sets a variable and a route that answers twice still see the value of the moment. */
const ENV_WINDOW = 'kernel/config.js'
const SKIP_DIRS = new Set(['node_modules', '.scratch', 'test', 'data'])

function productionFiles(dir) {
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) { if (!SKIP_DIRS.has(entry.name)) out.push(...productionFiles(full)) }
    else if (/\.(?:c|m)?js$/.test(entry.name)) out.push(full)
  }
  return out
}

test('only kernel/config.js touches the environment — every other caller asks it', () => {
  const offenders = []
  for (const file of productionFiles(API)) {
    const rel = path.relative(API, file).split(path.sep).join('/')
    if (rel === ENV_WINDOW) continue
    fs.readFileSync(file, 'utf8').split(/\r?\n/).forEach((line, i) => {
      if (line.includes('process.env')) offenders.push(`${rel}:${i + 1}`)
    })
  }
  assert.deepEqual(offenders, [], `process.env outside the window — ask kernel/config.js: ${offenders.join(', ')}`)
})

/* P7.7: a module's operational chatter goes through kernel/log.js, not the console it happens to
   sit in. The reason is not tidiness — `log.warn()` can be pointed somewhere else by the instance
   (a test that wants silence, a container that wants structured lines) while a `console.warn()` is
   hardcoded to this process's stderr, and a request handler that writes there is a handler that
   cannot be silenced or routed. Comment lines are not calls, the same exception the fs guard makes.
   The map opened at 27 files and 91 lines on 2026-11-02 and emptied the same day, wave by wave:
   assistant, health and diet, then calories/membership/checkin/billing, then the rest. With no
   entries the rule is absolute — a module that reaches for the console now is an offender, and the
   only way to silence it is to add a line to this list, which is a decision somebody has to make
   in review. `test/log-sink.test.js` pins what the sink does with a line once it has it. */
const CONSOLE_RATCHET = new Map([
])

const CONSOLE_CALL = /\bconsole\.(?:log|info|warn|error|debug|trace)\b|console\[\w+\]/

/* P8.8: the same rule now covers kernel/ and store/. They were never meant to be an exception — a
   store that writes to stderr on a corrupt file is exactly the line an instance would want routed.
   The one file allowed to reach for the console is kernel/log.js, because it is the sink. */
const CONSOLE_LAYERS = [MODULES, path.join(API, 'kernel'), path.join(API, 'store')]
const THE_SINK = 'kernel/log.js'

test('a module writes through kernel/log.js, not the console — and the ratchet only shrinks', { skip: WHEN_MODULES_EXIST }, () => {
  const offenders = []
  const seen = new Set()
  for (const layer of CONSOLE_LAYERS) {
    for (const file of sourceFiles(layer)) {
      const rel = path.relative(API, file).split(path.sep).join('/')
      if (rel === THE_SINK) continue
      const src = fs.readFileSync(file, 'utf8')
      const calls = codeLines(src).filter(line => CONSOLE_CALL.test(line))
      if (!calls.length) continue
      seen.add(rel)
      const ceiling = CONSOLE_RATCHET.get(rel)
      if (ceiling === undefined) {
        offenders.push(`${rel} logs to the console in ${calls.length} line(s) — route them through kernel/log.js, or name the file with its count in CONSOLE_RATCHET`)
        continue
      }
      if (calls.length > ceiling) {
        offenders.push(`${rel} grew from ${ceiling} to ${calls.length} console lines — the ratchet only shrinks`)
      }
    }
  }
  for (const [rel, ceiling] of CONSOLE_RATCHET) {
    if (!seen.has(rel)) offenders.push(`${rel} is on the console ratchet at ${ceiling} but has no console calls left — prune the entry`)
  }
  assert.deepEqual(offenders, [], offenders.join('\n'))
})

/* The entry point is wiring and nothing else: a route registered here is a route that skipped its
   feature folder, and the file stops being readable as the list of what the instance is made of.
   The number is the budget ARCHITECTURE.md states, measured on 2026-11-02, and — like the size
   ratchet — a file that comes down may be lowered here but never raised. */
const SERVER_BUDGET = 250

test('server.js stays a bootstrap — the budget is its own line count, and it only comes down', () => {
  const src = fs.readFileSync(path.join(API, 'server.js'), 'utf8')
  const lines = src.split(/\r\n|\n/).length - (src.endsWith('\n') ? 1 : 0)
  assert.ok(
    lines <= SERVER_BUDGET,
    `server.js is ${lines} lines against a budget of ${SERVER_BUDGET} — the new code belongs in a module, not in the entry point`
  )
})

/* P8: who is calling. `Host` is a header the client writes, so a request that says
   `Host: localhost` used to be a developer, and behind a same-host proxy or in compose every
   request says that. A body field named isAdmin is the same mistake with one fewer hop. The only
   evidence a permission decision may read is the session cookie (kernel/sessions.js) and, for the
   development shortcut, the socket address this process observed — which is in kernel/sessions.js's
   localAdmin() and nowhere else. */
const CLIENT_WRITTEN_IDENTITY = /req\.headers\??\.host|headers\[['"]host['"]\]|body\.isAdmin|context\.isAdmin|context\.isDev/

test('a permission decision never reads a field the client wrote', { skip: WHEN_MODULES_EXIST }, () => {
  const offenders = []
  for (const file of productionFiles(API)) {
    const rel = path.relative(API, file).split(path.sep).join('/')
    for (const line of codeLines(fs.readFileSync(file, 'utf8'))) {
      if (CLIENT_WRITTEN_IDENTITY.test(line)) offenders.push(`${rel}: ${line.trim().slice(0, 90)}`)
    }
  }
  assert.deepEqual(offenders, [], `identity taken from a client-written field — decide it from the session:\n${offenders.join('\n')}`)
})
