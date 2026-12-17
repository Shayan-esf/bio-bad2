/* opengym-api — passkey (WebAuthn) auth + per-user state storage for openGym
   No framework, JSON-file storage, signed session cookies.               */
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import * as coachConfig from './modules/coach/config.js';
import { coachRoutes } from './modules/coach/routes.js'; import { assistantRoutes } from './modules/assistant/routes.js'; import { assistantCircuitBreaker } from './modules/assistant/circuit-breaker.js';
import { calorieRoutes } from './modules/calories/routes.js'; import { recipeRoutes } from './modules/recipes/routes.js'; import { healthRoutes } from './modules/health/routes.js';
import { dietRoutes } from './modules/diet/routes.js'; import { supplementRoutes } from './modules/supplements/routes.js';
import { checkinRoutes } from './modules/checkin/routes.js';
import { loadCheckinStore } from './modules/checkin/store.js';
import { loadHealthStore } from './modules/health/store.js';
import { membershipRoutes } from './modules/membership/routes.js';
import { loadMembershipStore } from './modules/membership/store.js';
import { visionRoutes } from './modules/vision/routes.js'; import { referralRoutes } from './modules/referrals/routes.js';
import { testPush } from './push-messages.js';
import { hashPassword, passwordLength, warmUp } from './password.js';
import { dropDeviceLinks } from './device-link.js';
import { mediaConfig, MediaError, HASH_RE } from './media.js';
import { stampPut } from './sync-stamps.js';
import { createDbStore, atomicWrite } from './store/db.js';
import { createStateStore, UNREADABLE, forClient } from './store/state.js';
import { seedStore } from './store/seeds.js';
import { createArticleSeeds } from './store/article-seeds.js'; import { createThirtyDayChallengeSeeds } from './store/thirty-day-challenge-seeds.js';
import { createSampleVideoCourseSeeds } from './store/video-course-seeds.js'; import { createShopSeeds } from './store/shop-seeds.js';
import { loadEnvFile, loadConfig, ensureDirs } from './kernel/config.js';
import { json, readBody as readBodyRaw, HttpError } from './kernel/http.js';
import { createRouter } from './kernel/router.js';
import { stravaRoutes } from './modules/strava/routes.js';
import { medicationRoutes } from './modules/medication/routes.js';
import { createMedicationTick } from './modules/medication/reminders.js';
import { checkRouteDeps } from './kernel/wiring.js';
import { createPipeline, bodyDeadline } from './kernel/pipeline.js';
import { createSessions } from './kernel/sessions.js';
import { createCsrf } from './kernel/csrf.js';
import { createAudit } from './kernel/audit.js';
import { createIdentity } from './kernel/identity.js';
import { createHealthProbe } from './kernel/health.js';
import { createGates } from './kernel/gates.js';
import { createAntiCrawl } from './kernel/anti-crawl.js';
import { startCoach } from './modules/coach/lib/boot.js';
import { loadSecret } from './kernel/boot-secrets.js';
import { createCoachPublic } from './modules/coach/lib/public.js';
import { createGymHelpers } from './modules/gym/lib.js';
import { createPushEngine } from './modules/push/engine.js';
import { createSyncHelpers } from './modules/sync/lib.js';
import { createCeremonyStores } from './modules/auth/lib/ceremonies.js';
import { createPresenceBoard } from './modules/coaching/lib/presence.js';
import { createSignInThrottle } from './modules/auth/lib/throttle.js';
import { createCredentials } from './modules/auth/lib/credentials.js';
import { createPasskeyHelpers } from './modules/auth/lib/passkeys.js';
import { createMediaEngine } from './modules/media/lib.js';
import { accountRoutes } from './modules/account/routes.js';
import { authRoutes } from './modules/auth/routes.js';
import { gymRoutes } from './modules/gym/routes.js';
import { coachingRoutes } from './modules/coaching/routes.js';
import { coachManagementRoutes } from './modules/coach/management.js';
import { pushRoutes } from './modules/push/routes.js';
import { mediaApiRoutes } from './modules/media/routes.js';
import { challengeRoutes } from './modules/challenges/routes.js';
import { videoCourseRoutes } from './modules/video-courses/routes.js'; import { coachVideoCourseRoutes } from './modules/coach/video-courses.js'; import { shopRoutes } from './modules/shop/routes.js';
import { syncRoutes } from './modules/sync/routes.js';
import { contentRoutes } from './modules/content/routes.js';
import { billingRoutes } from './modules/billing/routes.js';
import { systemRoutes } from './modules/system/routes.js';
import { exerciseRoutes } from './modules/exercises/routes.js';
import { workoutRoutes } from './modules/workouts/routes.js';
import { visionModelRoutes } from './modules/vision/models.js';
import { adminRoutes } from './modules/admin/index.js';
import { passwordRoutes } from './modules/auth/password.js';
import { telegramSyncRoutes, telegramSync } from './modules/telegram-sync/index.js';

// Load .env if present, then read the instance's configuration.
loadEnvFile();
const config = loadConfig();
const {
  PORT, DATA, RP_ID, ORIGIN, RP_NAME, ADMIN_UIDS, INVITE_ONLY, FIRST_USER_ADMIN,
  ALLOW_GUEST, PASSWORD_LOGIN, DEFAULT_LANG, TRUST_PROXY, SESSION_DAYS, MAX_BODY, SECURE
} = config;

const EXERCISE_MEDIA_DIR = ensureDirs(config);
/* ---------- secret ---------- */
const SECRET = loadSecret(DATA);

const dbStore = createDbStore({ dataDir: DATA });
const stateStore = createStateStore({ dataDir: DATA });
const {
  file: stateFile, read: readState, readStrict: readStateStrict, readCached: readStateCached,
  invalidate: invalidateStateCache
} = stateStore;
let db = dbStore.load();
// Seeding is the store's own business; the entry point only says which gates the content reads.
const { gymSeedChanged } = seedStore(db, { INVITE_ONLY });
const { isAdmin, ADMIN_ROLE_TEMPLATES, hasAdminPermission, publicUser } = createIdentity({ ADMIN_UIDS });

const saveDb = () => dbStore.save(db);
const { WID_KEEP, notePull, lastSyncOf, record, records } = createSyncHelpers({ saveDb });
/* ---------- sessions (signed cookie) ---------- */
const sessions = createSessions({
  config, secret: SECRET, getDb: () => db, saveDb, json, audit: (req, ev, f) => audit(req, ev, f), isAdmin, hasAdminPermission,
});
const {
  makeGhostToken, makeSession, sessionVersion, sessionOf, userFromToken, readSession, localAdmin, requireAdmin,
  sessionCookie, clearCookie, ghostCookie, clearGhostCookie
} = sessions;

const {
  gymNum, GYM_PROMO_IDS, gymText, SESSION_GENDERS, sessionGender, gymSessions, gymCoaches,
  gymPromos, publicSampleGym, resolveGymForManager
} = createGymHelpers({ db, isAdmin, json, readSession, localAdmin, record });
/* ---------- CSRF ---------- */
const csrfOk = createCsrf({ origin: ORIGIN });
const { challenges, putChallenge, takeChallenge, pairings, makePairCode } = createCeremonyStores({ crypto });

/* ---------- helpers ---------- */
// readBody's limit is the instance's MAX_BODY unless a route asks for its own.
const readBody = (req, maxLimit) => readBodyRaw(req, maxLimit ?? MAX_BODY);
// A caller-supplied field that is meant to be text. String() alone is not safe on a parsed body:
// `{"code":{"toString":1}}` is valid JSON and String() throws on it.
const text = v => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');
const b64uToBuf = s => Buffer.from(s, 'base64url');

const { presence, livePresence } = createPresenceBoard({});

const {
  vapid, MAX_SUBS_PER_USER, pushEndpointError, sendPush, scheduleRestTimer, cancelRestTimer,
  deviceIdOf, userNow, nativePushConfigured
} = createPushEngine({ DATA, ORIGIN, SECURE, db, fs, livePresence, path, readStateCached, saveDb });

/* ---------- audit log ---------- */
const auditLog = createAudit({ dataDir: DATA, atomicWrite, limitAddress: req => limitAddress(req) });
const { audit, auditFail, auditLines, auditKeep } = auditLog;
const {
  AUTH_BURST, ADDR_FAILS, ACCOUNT_FAILS, THROTTLED,
  limitAddress, tooMany, addressPaused, strikeAddress
} = createSignInThrottle({
  PASSWORD_LOGIN, TRUST_PROXY, audit, db, json,
  // The backoff asks at runtime, long after the password helpers below exist.
  hasPassword: u => hasPassword(u)
});

const {
  hasPassword, passwordWayIn, passwordHolder, holdsName, nameTaken,
  emailHolder, emailTaken, phoneHolder, phoneTaken, EMAIL_ERRORS,
  loginTarget, acctKey, passkeyCount, POLICY_ERRORS, policyError,
  WRONG, setPassword, passkeyStepUp, passwordAttempt, proveOwner, claimFirstAdmin
} = createCredentials({
  ACCOUNT_FAILS, ADDR_FAILS, FIRST_USER_ADMIN, ORIGIN, PASSWORD_LOGIN, RP_ID,
  audit, b64uToBuf, db, json, limitAddress,
  pairings, sessionVersion, takeChallenge, text, tooMany
});

if (PASSWORD_LOGIN) warmUp();

const {
  passkeyState, LIMIT, notSignedIn, moreOptions, newPasskey
} = createPasskeyHelpers({
  ORIGIN, RP_ID, RP_NAME, audit, db, json, passwordWayIn
});

const {
  MEDIA, MEDIA_BURST, MEDIA_LIMITS, MEDIA_ON, MEDIA_SWEEPS, mediaSweepAll, mediaThrottle, sendMediaFile
} = createMediaEngine({ DATA, audit, db, fs, path, readState });
const { dataWritable } = createHealthProbe({ DATA, fs, path });
const { ensureDefaultEducationalArticles, seedDefaultEducationalArticles } = createArticleSeeds({ db, saveDb });
ensureDefaultEducationalArticles();
const { ensureSampleVideoCourses } = createSampleVideoCourseSeeds({ db, saveDb });
ensureSampleVideoCourses(); createShopSeeds({ db, saveDb }).ensureDefaultShopProducts();
const { seedDefaultThirtyDayChallenges } = createThirtyDayChallengeSeeds({ db, saveDb });
const {
  COACH_CERTIFICATES_MAX, COACH_GALLERY_MAX, normalizeCoachCertificates, normalizeCoachGallery, publicCoach
} = createCoachPublic({ text });
/* One bag for every feature module: each is handed the whole of it and returns its route table,
   so adding a route family means one name in the list below, not another hand-written argument
   list. What each module reads out of it is its own business. */
const antiCrawl = createAntiCrawl({ config, secret: SECRET, limitAddress, sessionOf, isAdmin, audit, json });
const routeDeps = {
  ACCOUNT_FAILS, acctKey, ADDR_FAILS, addressPaused, ADMIN_ROLE_TEMPLATES,
  ADMIN_UIDS, ALLOW_GUEST, antiCrawl, assistantCircuitBreaker, atomicWrite, audit, auditFail, auditKeep,
  auditLines, auditLog, b64uToBuf, cancelRestTimer, claimFirstAdmin,
  clearCookie, clearGhostCookie, coachConfig, config, crypto, DATA,
  dataWritable, db, dbStore, DEFAULT_LANG, deviceIdOf, dropDeviceLinks,
  EMAIL_ERRORS, emailTaken, ensureDefaultEducationalArticles, seedDefaultThirtyDayChallenges,
  EXERCISE_MEDIA_DIR, forClient, fs, ghostCookie, gymCoaches, gymNum,
  gymPromos, gymSessions, gymText, HASH_RE, hashPassword, hasPassword,
  invalidateStateCache, INVITE_ONLY, isAdmin, json, lastSyncOf, LIMIT, localAdmin,
  livePresence, loadCheckinStore, loginTarget, makeGhostToken, makePairCode,
  makeSession, MAX_SUBS_PER_USER, MEDIA, MEDIA_BURST, MEDIA_LIMITS, MEDIA_ON,
  MEDIA_SWEEPS, mediaConfig, MediaError, mediaThrottle, moreOptions,
  nameTaken, newPasskey, normalizeCoachCertificates, normalizeCoachGallery,
  nativePushConfigured, notePull, notSignedIn, ORIGIN, pairings, passkeyCount, passkeyState,
  PASSWORD_LOGIN, passwordAttempt, passwordLength, passwordWayIn, path,
  phoneTaken, policyError, presence, proveOwner, publicCoach,
  publicSampleGym, publicUser, pushEndpointError, putChallenge, readBody,
  readHealthStore: loadHealthStore, readMembership: loadMembershipStore,
  readSession, readState, readStateCached, readStateStrict, record, records,
  requireAdmin, resolveGymForManager, RP_ID, RP_NAME, saveDb,
  scheduleRestTimer, seedDefaultEducationalArticles, sendMediaFile, sendPush,
  SESSION_DAYS, sessionCookie, sessionOf, sessions, sessionVersion,
  setPassword, stampPut, stateFile, strikeAddress, takeChallenge, testPush,
  text, tooMany, UNREADABLE, vapid, WID_KEEP, WRONG, telegramSync
};

/* ---------- routes ---------- */
/* One list, so the boot check and the merge see the same factories, in the order the tables always
   merged: a later key wins, and the two guarded families stay absent — not refusing — when off. */
const routeFactories = [
  visionModelRoutes, workoutRoutes, exerciseRoutes, systemRoutes, billingRoutes, videoCourseRoutes, shopRoutes,
  contentRoutes, syncRoutes, challengeRoutes, pushRoutes, coachManagementRoutes, coachVideoCourseRoutes, coachingRoutes,
  gymRoutes, adminRoutes, accountRoutes, authRoutes, referralRoutes,
  ...(PASSWORD_LOGIN ? [passwordRoutes] : []),
  coachRoutes, assistantRoutes, calorieRoutes, recipeRoutes, healthRoutes, dietRoutes, supplementRoutes, checkinRoutes,
  membershipRoutes, visionRoutes, telegramSyncRoutes, stravaRoutes, medicationRoutes, ...(MEDIA_ON ? [mediaApiRoutes] : [])
];

// A name a factory destructures that the bag does not carry used to answer as a TypeError on the
// first request to that route. It now answers here, before the port is open.
checkRouteDeps(routeFactories, routeDeps);

const routes = Object.assign({}, ...routeFactories.map(build => build(routeDeps)));

const router = createRouter(routes);

/* ---------- Coach: boot recovery, notifications, scheduled reviews ---------- */
startCoach({ db, sendPush, userNow });
const medicationTick = createMedicationTick({ db, saveDb, sendPush });
setInterval(() => {
  medicationTick().catch(error => console.error('Medication reminder tick failed', error.message));
}, 10000).unref();

const requestPipeline = createPipeline({
  router, json, HttpError,
  onStart: bodyDeadline,
  // The instance's gates: origin, sign-in budgets, Ghost Mode, disabled accounts, contract errors.
  ...createGates({
    ADDR_FAILS, AUTH_BURST, ORIGIN, THROTTLED,
    antiCrawl, audit, csrfOk, json, limitAddress, sessionOf, tooMany, userFromToken
  })
});

const server = http.createServer(requestPipeline);

// Node's default of 300 s for a whole request would answer 408 to a 40 MB video on a ~1 Mbit/s
// uplink. Half an hour covers that; a stalled upload is cut much sooner by its own 60 s idle
// timer in media.js, a client that never finishes its headers still meets headersTimeout, and
// every other route's body still has to arrive within five minutes (bodyDeadline above).
server.requestTimeout = 30 * 60000;
server.headersTimeout = 60000;
// The gym seed's fill (GYM_SEED_VERSION, above) changes the store at boot. Writing it now means
// the backfill survives a restart even if nothing else touches the store, and the next boot finds
// the version already taken. A store that could not be written is left as it is: the fill is in
// memory either way, and the next successful save carries it.
if (gymSeedChanged) { try { saveDb(); } catch (e) { console.error('db save failed', e.message); } }
// The port is read back off the listener rather than echoed from PORT, so the line states the
// port that was actually bound: with PORT=0 the OS picks one, and a caller that did not choose it
// (the tests spawn the server that way, and so does anyone running two instances on one box) has
// no other way to learn it.
server.listen(PORT, () => console.log(`gym-api on :${server.address().port} (rpID=${RP_ID}, origin=${ORIGIN})`));
