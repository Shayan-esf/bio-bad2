# Production readiness

**Decision — hold public traffic.** The current storage model supports a single API process on a persistent host. This review covers the default web and API targets. It does not certify mobile releases, the Telegram bot, paid provider integrations or the optional Coach image.

## Verification snapshot

The comparison checkout was 49bb5b13. This is a local engineering check. No live traffic or production records were used.

| Check | Result |
| --- | --- |
| API | 1,124 passed, 3 skipped. Kubernetes and Helm fixtures are absent. One legacy frontend string parity check skipped. |
| API contracts | 451 routes and generated reference in sync. Coach assets in sync. |
| Telegram bot | 189 tests passed with Supabase installed. Node 22 is required by the locked SDK. |
| Frontend | 7,306 passed and 470 failed across 176 failing files. All 470 failures were also present in the previous 490. The 140 focused sign-in, sync, backup and audit tests passed. The full suite still blocks release. |
| Frontend quality checks | 46 architecture tests passed. Lint, production build, bundle budget and eager dependency check passed. All 82 lazy routes were split out. Vite still warns about large chunks and a static import of the QR scanner. |
| First load | 1,049.2 to 1,038.2 kB compressed on the local build. The separate optional worker list changed from 435 existing files plus two missing files to 448 existing files and zero missing files. Estimated gzip transfer for existing optional assets fell from 4.13 to 4.03 MB. The worker now schedules at most six optional fetches concurrently and skips them in Data Saver mode. |
| Containers | Both default images built. The isolated test used port 3123 for the API, port 8090 for nginx and the /gym prefix. It verified nginx syntax, HTML, immutable JavaScript caching, storage health and anonymous management denials. |
| npm advisories | No findings in the default API runtime, web runtime or bot dependencies. After sharing Capacitor CLI 7.6.8 with the icon generator, a clean frontend install reported 14 moderate, 10 high and zero critical advisories. The remaining tar dependency still has high severity findings. Android template extraction and generation of 74 Android assets passed in isolation. |

Continue frontend triage with the workout start queue, body analysis, recovery charts, settings navigation and receipt workflows. Some assertions use retired selectors and text. Establish actual behavior with browser scenarios before changing expectations. The frontend tests also attempted requests to a missing local service on port 3000. Validate the packaged mobile server URL before releasing a phone build.

### Recovery checks

- Restore now keeps repeated routines on separate days. It can only preserve entries still present in the source backup. For previously lost entries, inspect an older snapshot before overwriting it.
- Pending changes on disconnect can be exported as JSON or as a ZIP with media. Verify a backup on a second device before discarding the original, especially if a missing-file warning appears.
- Sign-in offers device-code redemption on supported browsers. Verify both the button and a QR deep link on the production passkey origin.
- The frontend lockfile overrides the icon generator's older CLI dependency. Recheck Android and iOS tooling when updating Capacitor. The container smoke test predates this frontend patch set.

## Before the first public request

1. Revoke and replace the Gonka, THK and Gemini credentials previously embedded in the repository. Review usage and billing, CI logs, repository history, cached test transforms, older images, database files and backups. Removing the literals from this checkout cannot revoke a key or clean earlier copies. Check existing provider URLs and AI special access rules. Existing records are preserved on upgrade. Replace any name-based grants with the intended account IDs.
2. Resolve and rerun the failing frontend tests. Verify sign-in, session recovery, backup import, workout logging and offline updates in a browser with representative accounts. Exercise role restrictions and billing recovery with synthetic data. Check Persian and English layouts. Review the build-tool advisories, including tar in the Capacitor toolchain, before shipping mobile artifacts.
3. Provision a private, persistent data directory with restricted permissions and encrypted backups. Keep provider credentials and the Coach login mount out of source control and build contexts. A database export can contain credentials. Restrict its distribution. Check that sample accounts, listings, coupons and prices in api/store/seeds.js are appropriate for the target installation.
4. Set ORIGIN to the exact public HTTPS origin and RP_ID to the passkey domain. Preserve the existing relying party ID for existing credentials. Configure TLS and host validation at ingress. Require explicit ADMIN_UIDS, leave FIRST_USER_ADMIN and ADMIN_LOCAL_AUTH off, and decide whether to require invites. Existing password users need PASSWORD_LOGIN=1 to continue using passwords. Test passkey and recovery flows before changing authentication options.
5. The default Compose listener binds to host loopback. Keep the API private. Configure the immediate proxy to overwrite X-Forwarded-For with the client address. Set TRUSTED_PROXY_CIDR to that proxy's exact source address as seen by nginx. Confirm separate clients get separate rate budgets. Leave CF_CONNECTING_IP empty unless the trusted edge overwrites it and direct connections are blocked. The production stack no longer injects the host gateway alias. Check any host-based AI endpoints before upgrading.
6. Build immutable release tags from a reviewed commit. Record the previous image digests and data snapshot together. Stage on a separate host or isolated network. Verify health through ingress, alert on 5xx, 429, write failures, free disk space, event-loop delay and backup age. Logs must exclude credentials, query strings and health payloads.

## Release verification

Run from the repository root with Node 22 and a clean checkout. Use the same locked dependency versions as CI. These commands exercise the default images and keep the smoke test off the public network.

```sh
npm ci --ignore-scripts
npm --prefix api ci --omit=optional
npm --prefix frontend ci --ignore-scripts
npm --prefix telegram-bot ci --ignore-scripts
npm --prefix telegram-bot test
npm --prefix api audit --omit=optional
npm --prefix frontend audit --omit=dev
npm --prefix api test
npm --prefix api run routes:check
node scripts/build-api-docs.mjs --check
node scripts/build-coach-assets.mjs --check
npm --prefix frontend run test:arch
npm --prefix frontend run lint
npm --prefix frontend test
npm --prefix frontend run build
npm --prefix frontend run budget
npm --prefix frontend run check:eager
docker compose --env-file .env.example config --no-env-resolution --quiet
docker build -t opengym-api:verify -f api/Dockerfile .
docker build -t opengym-web:verify -f web/Dockerfile .
sh scripts/smoke-containers.sh opengym-api:verify opengym-web:verify
```

On staging, exercise typical concurrent syncs, media uploads, dashboard reads and session refreshes. Record p50, p95 and p99 latency, write errors, CPU, memory and disk latency at expected peak and during restart. Agree on capacity and recovery targets before launch. The bundle report measures compressed bytes, not browser rendering time. Test cold and warm starts on slow devices, including service worker upgrades and Data Saver. With Data Saver on, a previously unvisited optional route may need a connection.

## Architecture decisions

| Area | Current evidence | Decision and trigger |
| --- | --- | --- |
| Account and billing state | api/store/db.js holds a process-local object and synchronously rewrites the full database and backup. api/modules/billing/service.js handles recovery across files. | Keep one writer. Before parallel writers, high write concurrency or high availability, migrate accounts, entitlements, receipts and audit records to PostgreSQL with unique constraints, transactions, idempotency keys and tested import reconciliation. Keep store interfaces stable. |
| Background work | api/modules/coach/jobs.js caps active jobs at two and tracks queued profiles in memory. Medication ticks run in the API process. | For guaranteed delivery, retries across restarts or multiple workers, record work in the same transaction as the business change. Use a PostgreSQL outbox with leases, bounded retries, failed-job review and idempotent handlers. Add a dedicated broker when throughput or routing warrants it. |
| Rate limits and caches | api/rate-limit.js is local. api/store/state.js and the assistant response cache have byte and entry limits. Assistant daily counters reside on the database object and are not durably committed per turn. | Keep the local caches for one instance. Enforce spending limits at the provider. Use durable usage accounting before relying on quotas for billing. Introduce Redis for shared rate limits across API replicas only when needed. |
| Media and search | nginx serves static exercise media. Private uploads share the data volume. Catalogue search and assistant retrieval already have local implementations. | Move private media to access-controlled object storage before multiple hosts need it. Cache immutable public assets at the edge. Require measured search quality or latency problems before adding a search or vector database. |
| Client and server | The default web image builds from frontend and packages/shared. The API reads shared challenge data. The mobile Coach and dev-only calorie middleware still depend on API source. | Keep the separate release images. Preserve the shared catalogue generator. Verify the mobile pipeline separately when changing the Coach core. |

## Recovery drill

Pause incoming writes and stop the sole API process. Snapshot the complete data directory, including the session secret, user documents, uploads and billing journals. Encrypt and copy the snapshot off-host. The adjacent db.json.bak copy protects against a damaged file on the same volume and cannot recover a lost volume. Restore into an isolated directory and boot with outbound integrations disabled. Verify record counts, one account login, workout history, a receipt and media access. Record elapsed recovery time. For rollback, stop new writes, preserve the failed state, restore the compatible snapshot and matching images, and reconcile intervening payments before reopening traffic.
