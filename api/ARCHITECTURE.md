# api architecture

`api/` is a Node HTTP server with no framework and no database engine: one request pipeline, one
route table merged from feature modules, and JSON files under `DATA_DIR`. This file states the
layers, who owns what, and the names that may not change. Rules that a test already forces are
marked with that test; rules that are not yet enforced are in the last section, with the phase that
enforces them. Nothing here is decoration — a rule that no test or allowlist carries is a wish.

## Layers

| layer | what lives there | may read |
|---|---|---|
| `server.js` | bootstrap only: env load, singletons, the `routeDeps` bag, the route-table merge, the pipeline, `listen`. 250 lines; nothing new goes in it that does not belong to wiring | `kernel`, `store`, `modules`, root libraries |
| `kernel/` | infrastructure with no knowledge of any feature: `config`, `http`, `router`, `pipeline`, `sessions`, `session-token`, `session-cookies`, `log`, `csrf`, `audit`, `gates`, `identity`, `health`, `addresses`, `boot-secrets`, `wiring` | the environment only through `kernel/config.js`; nothing under `modules/` |
| `store/` | the filesystem for user data: `db.js` (the whole-database file), `state.js` (`state-<uid>.json`), `seeds.js`, `article-seeds.js`. The lists a fresh instance ships with are data, not file handling, and live here rather than in the module that reads them (`diet-template-seeds.js`) | `node:fs`, `DATA_DIR` |
| `modules/<feature>/` | one folder per business capability: `routes.js` exporting `<feature>Routes({ … })`, `lib.js` / `lib/` for pure logic, `store.js` for file access. A feature with an engine keeps `engine.js` as the dispatcher and gives every other decision its own file beside it — the assistant's provider transport, prompt assembly, answer shape, live turn and `local/` rule families are five such files | see the three reading rules below |
| `api/` root | shared libraries with fixed names: `media.js`, `password.js`, `rate-limit.js`, `durable.js` (owns `atomicWrite`), `device-link.js`, `passkeys-store.js`, `verify-error.js`, `queue.js`, `sync-stamps.js`, `nudge.js`, `nudge-copy.js`, `push-messages.js` | whatever they already do — a new name here must be added to the `Dockerfile` |
| `data/` (runtime, git-ignored) | `DATA_DIR` — the database file, per-user state, uploads, media. `kernel/config.js` defaults it to `/data` | nothing reads it except `store/` and the module stores that will move behind it |

`store/db.js` re-exports `atomicWrite` from the root `durable.js`, and that is the write path every
store is meant to use; four sites still rename by hand (`media.js` twice, `modules/coach/config.js`,
`modules/coach/jobs.js`) and Phase 7.1 folds them. Every per-user document file follows the same
shape — `<prefix>-<uid>.json` holding `{ version: 1, uid, <slot>, updatedAt }`, the uid stripped to
`[A-Za-z0-9_-]` — which is what `store/document.js` will turn into one factory.

## Import direction

- A module never imports `server.js`: the entry point wires modules, not the reverse
  — `test/architecture.test.js`.
- A module never imports `fs` — file access belongs behind `store/` — same test. What is left of
  the eight legacy folders is named file by file in `FS_ALLOWLIST`, each entry carrying the reason
  and the phase that removes it; an entry marked `readOnly` is checked, not trusted, so a listed
  read turns into a failing write the moment it appears. A module added to `modules/` is covered
  from its first file, and a site that moves behind `store/` has to be pruned from the list before
  the suite goes green again.
- A feature never imports a sibling feature: `server.js` is the only place the two are allowed to
  meet, and it hands one the other's answer as a plain function in the `routeDeps` bag — the
  assistant reads health data through `readHealthStore` (which is `health/store.js#loadHealthStore`),
  never through an import of its own. The exercise catalogue is the one shared asset listed by name
  in `SHARED_ASSETS`; a second shared file means a decision added to that list, not a new import.
  — `test/architecture.test.js`.
- `kernel/` imports nothing from `modules/`. If infrastructure needs a feature's answer, the answer
  arrives as a hook argument (`createPipeline({ beforeRoute, handleError })` is the existing shape).

## The three reading rules

1. **A packaged, read-only asset may be read directly by the module that ships it** — a CSV or JSON
   fixture that lives in the image next to the code that parses it (`modules/calories/data/`, the
   Coach fixtures and prompt `.md` files, the assistant's `eval/`). It is source, not state.
2. **Anything under `DATA_DIR` is reached through `store/`** — one door, so atomic writes, the
   read cache and the boot/listing parity gate stay meaningful.
3. **No `process.env` outside `kernel/config.js`** — pinned by `test/architecture.test.js`, which
   walks every production file and names the line it objects to. `kernel/config.js` is the single
   window onto the environment: `envValue` is the `||` a caller would have written (unset *and*
   empty fall back), `envRaw` leaves a value unset for the caller that passes it on instead of
   defaulting it, `envNumber` is the `+(x || fb)` the clamps were built around — garbage stays
   garbage for the caller to catch — `envFlag` is the one spelling of "switched on", `dataDir()` is
   the folder a dozen stores each defaulted in their own words, `runtimeEnv()` is the bag for the
   two callers that take a whole environment, and `setEnvValue` / `applyAiProviderEnv` are the
   sanctioned writes: the admin's "use this provider now" has to reach the code that reads its key
   from the environment. `loadEnvFile` fills only what is missing (boot), `reloadEnvFile` lets the
   file win (the assistant re-reads it per call, so a mid-session edit is heard without a restart).
   Every accessor reads the variable *when it is called*, which is when the old inline read ran, so
   no capture point moved. Wiring still carries the boot values through the `routeDeps` bag; the
   accessors are for code that cannot be wired — a store that names its folder at import, a CLI
   that reads its mode when it runs.

## Naming

- A route factory is exported as `<feature>Routes({ name, name, … })` — it destructures the names it
  uses out of the bag rather than taking the bag. `modules/admin/` is the one folder with eleven
  tables: `index.js` exports `adminRoutes(ctx)` and merges them.
- A route is a key in one object literal: `'GET /api/x': async (req, res) => { … }`. The inventory
  scanner (`scripts/route-inventory.mjs`) recognises only that shape, and skips `data/`, `test/`,
  `scripts/`, `node_modules/` — which is also why a module may not keep a routable file in `data/`.
- `operationId` in `openapi.yaml` is camelCase, verb-first, unique, and never reused: it is the
  anchor of the rendered card (`id="op-<operationId>"`), so five operations once shared one anchor.
- Response shapes are contracts, not implementation details: `{ error }` for the API's own failures,
  `{ ok: true, … }` where a feature has grown that habit, Persian messages where the app shows them.
  Refactoring never changes a body; Phase 6 documents what the handler actually returns, including
  defects, rather than what it should return.

## The route contract

255 routes, all of them documented in `openapi.yaml`, checked four ways:
`scripts/route-inventory.mjs --check` against `test/fixtures/routes.json` (the table, and which file
each handler lives in), `scripts/openapi-surface.mjs` (served vs documented),
`test/openapi-routes.test.js` (including the shrink-only backlog in
`test/fixtures/openapi-untracked.json`, now empty) and the tags/`TAGS` coverage test in the same
file. `openapi.yaml` must parse with a real YAML parser (`js-yaml` v4) before anything is spliced
into it — `node scripts/build-api-docs.mjs --check` at the repository root is the permanent gate.
The hand-rolled indentation check that Phase 6 ran instead passed five flow-scalar defects and one
mis-indentation that only a parser sees, so a spec edit is not verified until it parses.

## Editing rules

- Files under `api/` are CRLF (`core.autocrlf`). Multi-line edits splice through a Node script that
  detects the EOL and rejoins; single-line edits are safe.
- The boot gate is the throwaway-`DATA_DIR` harness in `api/.scratch/` (git-ignored, rebuilt each
  phase: boot, mask, diff against the recorded reference). `IDENTICAL` and `LISTING IDENTICAL` mean a
  refactor changed no data and no filenames.
- `test/architecture.test.js`, `test/dockerfile-copy.test.js` and `test/route-inventory.test.js` are
  the three guards that a moved file can break; the Dockerfile guard compares `server.js`'s own
  imports with the `COPY` lines, so a new root library that is not copied fails there and not in
  production.
- The published reference page comes from `node scripts/build-api-docs.mjs` at the repository root
  (it needs `js-yaml`, installed at the root, and writes `website/api.html`, which is not in this
  checkout).

## Rules, and what enforces each

Phase 7.0 wrote this table as a list of intentions; Phase 7.8 checked each row against the suite.
Every rule is now held by a test, and the exceptions to a rule are named in that test's own allowlist
(`FS_ALLOWLIST`, `SHARED_ASSETS`, an empty `CONSOLE_RATCHET`) — except the two rows that describe a
deliberate leftover (`media.js`'s own renames, the privacy erases), which are written down here
because no guard is going to re-learn why they are allowed. Phase 8 added two guarded rows of its
own (identity, provider deadline), Phase 9 made the three quiet-failure writes durable, and Phase 10
added the cost-at-N row: what each of those numbers was measured at, and on what.

| rule | enforced by | status |
|---|---|---|
| modules never import `server.js` | `test/architecture.test.js` | green |
| a new module has no `fs` | `test/architecture.test.js` and its `FS_ALLOWLIST` | green — twelve named files, seven of them checked read-only; each entry says why that file reads `fs` itself |
| `server.js` stays bootstrap-only | `test/architecture.test.js` — `SERVER_BUDGET`, the ≤ 250 line count measured 2026-11-02, shrink-only like the size ratchet | done in Phase 7.8 at exactly 250: the file is the bag, the factory list and the wiring check, and a route that lands here has skipped its feature folder |
| one per-uid document store | `store/document.js`, nine consumers | done in Phase 7.1; `test/document-store.test.js` keeps it honest |
| one atomic-write path (`durable.js`) | every file the instance keeps goes through `atomicWrite`: `store/db.js`, `store/document.js`, `kernel/audit.js`, the assistant's history, the crowdsourced barcode list, `DATA/secret`, the VAPID pair and an exercise media upload | done in Phase 8.6 and Phase 9 — the three writes that survived it are the ones whose failure was quiet rather than loud: a half-written `DATA/secret` signs every cookie with a different key and logs everyone out with no error, a half-written `vapid.json` re-keys and silently deadens every push subscription already registered, and a media upload is named by the sha256 of its bytes, so a truncated one stays broken under that name forever. `media.js` keeps its own two rename sequences (both already fsync before the rename): one of them finalises a stream that is on disk under a temporary name, which `atomicWrite` cannot express, and the other cleans its `.tmp` up on failure, which it does not. The remaining bare writes are `kernel/health.js`'s empty probe file and `kernel/audit.js`'s append of one log line, where a lost tail is what an append log costs |
| one window onto the environment | `test/architecture.test.js` names every `process.env` line outside `kernel/config.js`; `test/config-env.test.js` pins what each accessor means | done in Phase 7.2 — 26 readers converted, the admin's provider write is the only one, and `reloadEnvFile` is the assistant's per-call re-read |
| packaged assets are the only direct reads | `FS_ALLOWLIST` in `test/architecture.test.js`, with `readOnly` entries the guard verifies | done in Phase 7.3; Phase 7.6 cleared the size outliers and left the six write/erase sites named on the list — each is a file it owns on purpose, not an oversized file |
| a privacy erase is not a document write | `health/purgeHealthStore`, `vision/clearUserVisionHistory` read `existsSync` and `unlinkSync` on purpose | they answer `(un)purged` / true-or-false about a file going away; `remove` would lose that |
| no feature-to-feature import | `test/architecture.test.js` — `SHARED_ASSETS` names the one file a feature may read from a sibling | done in Phase 7.4: the catalogue moved to `modules/exercises/`, and health data now reaches the assistant as `readHealthStore` from the bag |
| every name a factory destructures exists in the bag | `checkRouteDeps` runs at boot in `server.js`; `test/wiring.test.js` pins the parser and `test/route-deps.test.js` sweeps the real bag | done in Phase 7.5 — 123 names, 25 factories, none missing and none dead |
| layer size budgets (`modules/**` ≤ 400, `kernel/**` ≤ 200, `store/**` ≤ 1100) with a shrink-only ratchet for the outliers Phase 7.6 was written to clear | `test/file-size.test.js` — the ratchet holds each file's own line count, so an entry can only ever be lowered | written in Phase 7.6.a; the outliers came down one per step — 7.6.b `assistant/engine.js` (1239 → 268 over eight files), 7.6.c `coach/core/validate.js` (650 → 68 + four passes), 7.6.d the diet template list into `store/`, 7.6.e `coach/core/payload.js` (604 → 271 + bounds + reading), 7.6.f `assistant/rag/user-data-reader.js` (595 → 132 + state reader + body reader), 7.6.g `health/store.js` (566 → 180 + metrics + readings), 7.6.h `calories/csv-loader.js` (542 → 92 + parse + index), 7.6.i `coach/jobs.js` (523 → 362 + the job sandbox), 7.6.j `vision/rules.js` (438 → 80 + the rule table) and 7.6.k `kernel/sessions.js` (221 → 130 + the token signer + the cookie jar) — ten entries dropped, and the ratchet list is now empty |
| logging through `audit` or an injected sink, not `console.*` | `test/architecture.test.js`'s `CONSOLE_RATCHET`, now over `modules/`, `kernel/` and `store/` — empty, so the rule is absolute and a new entry is a review decision; `test/log-sink.test.js` pins `kernel/log.js` | done in Phase 7.7 for the modules (91 lines in 27 files) and Phase 8.8 for the other two layers (12 lines in 6 files, including the two `console[level]` calls in `store/document.js` the old pattern could not see). `kernel/log.js` is the one exempt file — it is the sink. `server.js` keeps its two boot lines on the console: they print before any instance could have routed them, and losing the port the API bound would cost more than the consistency buys; a line an operator reads back later belongs in `kernel/audit.js`, which is a per-decision change the plan does not make on anyone's behalf |
| an identity decision reads the session, never the request | `test/architecture.test.js` — `CLIENT_WRITTEN_IDENTITY` fails on `req.headers.host`, `body.isAdmin`, `context.isAdmin` and `context.isDev` anywhere in production code | done in Phase 8: the loopback shortcut is one function, `localAdmin()` in `kernel/sessions.js`, gated by `ADMIN_LOCAL_AUTH` (on unless `NODE_ENV=production`, forced on with `ADMIN_LOCAL_AUTH=1`) and keyed on `req.socket.remoteAddress`, which the client cannot write. The assistant's developer answers and the gym manager's fallback gym used to be one `Host: localhost` header away |
| an outbound provider call has a deadline | `fetchWithDeadline` in `kernel/http.js`, used by the calorie engine and the admin's AI test; the assistant's own client had one already | `AI_FETCH_TIMEOUT_MS` (default 45000, the timeout the assistant already used) — a provider that never answers was a spinner with no exit, since `fetch()` waits for the operating system's TCP timeout |
| a cost that repeats per profile is bounded by what it measures at N, not by the number that felt safe | `store/state.js` (a byte budget first, then a count ceiling, then lazy expiry) with `test/server-state-cache-bounds.test.js`; `modules/push/engine.js` (one `Set` of subscribed ids per sweep, one `saveDb` per sweep, `PUSH_SEND_SLOTS` across the instance) with `test/server-push-send-slots.test.js` | done in Phase 10, on these numbers: a state cache capped by entry count is no cap at all once a state is megabytes — 64 of them is the box, so the budget is 32 MB of held bytes and 500 profiles × 36 KB is 500 stats instead of about a second of `JSON.parse` on the main thread every tick; `db.subs.some()` per user measured 25 ms at 500 profiles × 10 subscriptions and 244 ms at 2000 × 10, where one `Set` built per sweep is 0.3 ms and 0.6 ms; a sweep that marked 200 users called `saveDb` 200 times at 18 ms each — 3.6 s of blocked event loop, against one write after the loop, and a crash inside that window costs a duplicate reminder, not a missed one; and `PUSH_CONCURRENCY=6` only ever limited one user's send, so a broadcast to 500 subscribed profiles was thousands of simultaneous outbound connections, now capped instance-wide at `PUSH_SEND_SLOTS` (default 16) and the pruning `saveDb` coalesced to one write per burst |
