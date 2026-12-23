import { createPushNetworkGuard } from './network-guard.js';
import { userNow, deviceIdOf } from './schedule.js';
import { createSendSlotPool } from './dispatch-index.js';
import { startPushSchedulers } from './schedulers.js';
/* Push: the VAPID identity, the endpoint guard that keeps a signed-in user from pointing this
   server at a private network, the send, the rest timers and the daily reminder tick.
   Moved out of server.js unchanged; the entry point wires it once the presence map exists. */
import webpush from 'web-push';
import { restTimerPush } from '../../push-messages.js';
import { envValue, envNumber } from '../../kernel/config.js';
import { log } from '../../kernel/log.js';
import { atomicWrite } from '../../durable.js';
import { createFcm } from './fcm.js';
import { DAY, PROMOTION_INTERVAL, normalizePushPreferences, quietAt } from './policy.js';
import { createSessionTokens } from '../../kernel/session-token.js';

const { sessionVersion } = createSessionTokens({});

export function createPushEngine({
  DATA, ORIGIN, SECURE, db, fs,
  livePresence, path, readMembership = () => null, readStateCached, saveDb
}) {

  /* ---------- push notifications (Web Push / VAPID) ---------- */
  const vapidFile = path.join(DATA, 'vapid.json');
  let vapid;
  /* The catch re-keys, so a vapid.json that never made it to disk is not a failed boot but a
     silent one: the old public key is gone and every subscription on every device stops
     answering. The write is durable so the pair the devices registered is the pair that survives. */
  try { vapid = JSON.parse(fs.readFileSync(vapidFile, 'utf8')); }
  catch { vapid = webpush.generateVAPIDKeys(); atomicWrite(vapidFile, JSON.stringify(vapid), 0o600); }
  const VAPID_SUBJECT = envValue('VAPID_SUBJECT', SECURE ? ORIGIN : 'mailto:admin@localhost');
  webpush.setVapidDetails(VAPID_SUBJECT, vapid.publicKey, vapid.privateKey);
  let sendFcm;
  try { sendFcm = createFcm(); }
  catch { log.error('BioPad FCM credentials could not be loaded'); }

  /* A push subscription's `endpoint` is a URL this server connects out to, chosen by whoever is
     signed in — so without a check /api/push/* is a request-forgery lever, and the api container
     sits on the same Docker network as the rest of the self-hoster's stack. Three limits below:

     1. PUSH_AGENT rejects any connection to a private/loopback/link-local address at the moment
        the socket is opened. Validating the URL alone would leave a DNS-rebinding window — the
        name is resolved a second time inside web-push — so the check has to live in the lookup
        the request itself uses, not in a prior pass. A literal IP address never goes through
        that lookup at all — Node hands it straight to connect() — so literals are judged by
        pushEndpointError instead: at subscribe, and again in sendPush for an endpoint that got
        into db.json some other way.
     2. PUSH_TIMEOUT_MS: an endpoint that accepts TCP and then stalls used to hang the request
        handler that awaited it, indefinitely. web-push sets no timeout of its own.
     3. PUSH_CONCURRENCY: one small request must not turn into an unbounded burst of outbound
        connections (with MAX_SUBS_PER_USER below, that is the other half of the same problem).
        PUSH_SEND_SLOTS is the same limit across the whole instance, because the timers below open
        one of these bursts per user at the same moment. */
  const PUSH_TIMEOUT_MS = 10000;
  const PUSH_CONCURRENCY = 6;
  const MAX_SUBS_PER_USER = 20;
  // PUSH_CONCURRENCY is a ceiling per send, and the reminder tick and the admin broadcasts start a
  // send per user: at a few hundred profiles that is thousands of simultaneous outbound
  // connections to the push services, which is how a self-hosted box gets its own egress saturated
  // and its push messages dropped by the services for hammering them. This is the ceiling for the
  // whole instance; sends past it wait for a slot instead of racing.
  const PUSH_SEND_SLOTS = Math.max(1, envNumber('PUSH_SEND_SLOTS', 16) || 16);
  const PUSH_MAX_WAITERS = Math.max(1, envNumber('PUSH_MAX_WAITERS', 1000) || 1000);
  const slotPool = createSendSlotPool({ maxSlots: PUSH_SEND_SLOTS, maxWaiters: PUSH_MAX_WAITERS });
  const acquireSendSlot = () => slotPool.acquire();
  const releaseSendSlot = () => slotPool.release();

  const { PUSH_AGENT, pushEndpointError } = createPushNetworkGuard();

  // `deviceId` narrows the send to the subscriptions one browser registered (the rest-timer alert
  // belongs to the device that started the rest, #348); a subscription stored without one (an
  // older client) still gets everything, as before. A resting device with no subscription of its
  // own gets nothing: the phone in the bag must not ring for a rest timed on the desktop. The
  // client re-sends its subscription with its id on every boot, so an id that changed heals there.
  // The wrapper is only the burst accounting below sendPushNow; a throw there must not strand the
  // count, or the pruning it is supposed to flush would never be written.
  async function sendPush(userId, payload, deviceId, stillActive = () => true, lookupCtx = null) {
    sendsInFlight++;
    try { return await sendPushNow(userId, payload, deviceId, stillActive, lookupCtx); }
    finally { sendsInFlight--; schedulePruneSave(); }
  }

  async function sendPushNow(userId, payload, deviceId, stillActive, lookupCtx = null) {
    const category = payload.category || (['membership-expiry', 'coach-proposal'].includes(payload.tag) ? 'service' : null);
    const user = lookupCtx?.usersById ? lookupCtx.usersById.get(userId) : db.users.find(u => u.id === userId);
    const now = new Date();
    const promotional = category === 'offers' || category === 'return';
    const interval = promotional ? PROMOTION_INTERVAL : category === 'announcements' || payload.tag === 'membership-expiry' ? DAY : 0;
    const budget = promotional ? 'promotion' : payload.tag === 'membership-expiry' ? 'membership' : category;
    if (interval && (!user || now - (user.pushSent?.[budget] || 0) < interval)) return { eligible: 0, accepted: 0 };
    if (user?.banned || user?.disabled) return { eligible: 0, accepted: 0 };
    if (payload.expiresAt && payload.expiresAt <= now.getTime()) return { eligible: 0, accepted: 0 };
    let quiet = false;
    const candidateSubs = lookupCtx?.subsByUserId ? (lookupCtx.subsByUserId.get(userId) || []) : db.subs;
    let subs = candidateSubs.filter(s => {
      if (s.userId !== userId) return false;
      if (s.platform !== 'android') {
        return !payload.nativeOnly && !promotional && (!deviceId || !s.deviceId || s.deviceId === deviceId);
      }
      if (!sendFcm || !category || !user || s.sessionExpires <= now.getTime() ||
          s.version !== sessionVersion(user) || (deviceId && s.deviceId !== deviceId)) return false;
      if (category === 'test') return true;
      const prefs = normalizePushPreferences(s.prefs);
      if (prefs[category] !== true) return false;
      if (category !== 'medication' && quietAt(prefs, now)) { quiet = true; return false; }
      return true;
    });
    if (!subs.length) return { eligible: 0, accepted: 0, quiet };
    // Discretionary messages go to one eligible installation per account.
    if (promotional) subs = [subs.sort((a, b) => (b.activeAt || 0) - (a.activeAt || 0))[0]];
    if (interval) {
      const previous = user.pushSent;
      user.pushSent = { ...previous, [budget]: now.getTime(),
        ...(payload.episode ? { returnEpisode: payload.episode } : {}),
        ...(payload.membershipEnd ? { membershipEnd: payload.membershipEnd } : {}) };
      try { saveDb(); }
      catch {
        user.pushSent = previous;
        return { eligible: 0, accepted: 0 };
      }
    }
    const body = JSON.stringify(payload);
    let accepted = 0;
    let dirty = false;
    let next = 0;
    const worker = async () => {
      while (next < subs.length) {
        const sub = subs[next++];
        if (sub.platform === 'android') {
          if (!(await acquireSendSlot())) continue;
          try {
            if (!db.subs.includes(sub) || !stillActive() || (payload.expiresAt && payload.expiresAt <= Date.now())) continue;
            if (await sendFcm(sub, payload, category)) accepted++;
          } catch (e) {
            log.error('native push send failed', userId, e.message);
            if (e.deadToken) { db.subs = db.subs.filter(s => s !== sub); dirty = true; }
          } finally { releaseSendSlot(); }
          continue;
        }
        // Re-judged before every send: PUSH_AGENT never sees a literal address, so an endpoint
        // that is private (however it got into db.json) is dropped here rather than connected to.
        const bad = pushEndpointError(sub.endpoint);
        if (bad) {
          log.error('push endpoint refused', userId, bad);
          db.subs = db.subs.filter(s => s.endpoint !== sub.endpoint); dirty = true;
          continue;
        }
        // urgency 'high' is the one lever we have over delivery speed — iOS/Android throttle
        // low-urgency background push more aggressively under battery-saving modes. TTL is left
        // at the library default (long) so a briefly-offline device still gets it once reconnected,
        // rather than risking it being dropped for the sake of shaving off latency that TTL doesn't
        // actually control anyway.
        try {
          if (!(await acquireSendSlot())) continue;
          try {
            if (!stillActive() || (payload.expiresAt && payload.expiresAt <= Date.now()) ||
                (category === 'medication' && !db.subs.includes(sub))) continue;
            await webpush.sendNotification({ endpoint: sub.endpoint, keys: sub.keys }, body,
              { urgency: 'high', ...(payload.expiresAt ? { TTL: Math.max(0, Math.floor((payload.expiresAt - Date.now()) / 1000)) } : {}), timeout: PUSH_TIMEOUT_MS, agent: PUSH_AGENT });
            accepted++;
          } finally { releaseSendSlot(); }
        } catch (e) {
          log.error('push send failed', userId, e.statusCode, e.body || e.message);
          // 404/410: the push service says the subscription is gone. 403: it refuses our VAPID
          // signature — a subscription made against a key this instance no longer has (data/vapid.json
          // regenerated). Neither will ever deliver again; keeping them only hides the fact from the
          // Settings toggle, which reads the browser's side. The client re-subscribes on its next boot.
          if (e.statusCode === 404 || e.statusCode === 410 || e.statusCode === 403) {
            db.subs = db.subs.filter(s => s.endpoint !== sub.endpoint); dirty = true;
          }
        }
      }
    };
    await Promise.all(Array.from({ length: Math.min(PUSH_CONCURRENCY, subs.length) }, worker));
    if (dirty) prunePending = true;
    return { eligible: subs.length, accepted };
  }

  /* Pruning dead subscriptions is bookkeeping, not the send. Most callers do not await sendPush at
     all (the rest-timer setTimeout, the Coach proposal hook), so a ./data that cannot be written
     right now — disk full, read-only mount, EIO — would turn the throw into an unhandled rejection
     and take the process down. The row is already gone from db.subs in memory, so only the copy on
     disk lags: the next saveDb() that succeeds, from any route, writes it out, and a restart
     re-reads the old file and prunes it again on the next send.
     One save for a whole burst rather than one per send: saveDb is a synchronous rewrite of the
     full db — 20 ms at 500 profiles — and an instance that has just lost its VAPID key pair gets a
     403 on every subscription of every user, so the old shape was hundreds of writes and seconds of
     blocked event loop out of a single reminder tick. Whoever finishes last takes the prune with
     it; an awaited send with nothing else in flight still writes before its response, as before. */
  let sendsInFlight = 0;
  let prunePending = false;
  function schedulePruneSave() {
    if (prunePending && sendsInFlight === 0) {
      prunePending = false;
      try { saveDb(); } catch (e) { log.error('push: could not save db.json', e.message); }
    }
  }

  // Rest-timer alerts: client schedules on start/extend, cancels on skip or on-screen completion —
  // this only fires when the tab was backgrounded/suspended and never got to cancel it itself.
  // One timer per device, not per account: a phone resting in the gym and a desktop tab at home
  // each carry their own, so the tab's on-screen completion (which cancels) cannot silence the
  // phone's alert. A client that sends no device id gets the old account-wide behaviour.
  // In memory only — an API restart drops whatever is pending.
  const restTimers = new Map(); // `${userId}:${deviceId}` -> Timeout
  const restKey = (userId, deviceId) => `${userId}:${deviceId || ''}`;
  function scheduleRestTimer(userId, deviceId, sec, lang) {
    const k = restKey(userId, deviceId);
    const t = restTimers.get(k);
    if (t) clearTimeout(t);
    restTimers.set(k, setTimeout(() => {
      restTimers.delete(k);
      sendPush(userId, restTimerPush(lang), deviceId);
    }, sec * 1000));
  }
  function cancelRestTimer(userId, deviceId) {
    // no device id: an older client — clear everything the account has pending, as it always did
    for (const [k, t] of restTimers) {
      if (deviceId ? k === restKey(userId, deviceId) : k.startsWith(userId + ':')) { clearTimeout(t); restTimers.delete(k); }
    }
  }
  // deviceIdOf lives in ./schedule.js.

  startPushSchedulers({ db, livePresence, readMembership, readStateCached, saveDb, sendFcm, sendPush });

  return {
    vapid, MAX_SUBS_PER_USER, pushEndpointError, sendPush, scheduleRestTimer,
    cancelRestTimer, deviceIdOf, userNow, nativePushConfigured: () => Boolean(sendFcm)
  };
}

