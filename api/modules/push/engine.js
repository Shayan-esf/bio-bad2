/* Push: the VAPID identity, the endpoint guard that keeps a signed-in user from pointing this
   server at a private network, the send, the rest timers and the daily reminder tick.
   Moved out of server.js unchanged; the entry point wires it once the presence map exists. */
import dns from 'node:dns';
import https from 'node:https';
import net from 'node:net';
import webpush from 'web-push';
import { ipv6Groups } from '../../kernel/addresses.js';
import { dayReminderPush, nudgePush, restTimerPush } from '../../push-messages.js';
import { effectiveRoutineId } from '../../queue.js';
import { excusedOn, nudgeFor, nudgeWindowOpen, toneOf } from '../../nudge.js';
import { envValue, envNumber } from '../../kernel/config.js';
import { log } from '../../kernel/log.js';
import { atomicWrite } from '../../durable.js';
import { createFcm } from './fcm.js';
import { DAY, PROMOTION_INTERVAL, announcementMatches, normalizePushPreferences, quietAt } from './policy.js';
import { createSessionTokens } from '../../kernel/session-token.js';
import { loadMembershipStore } from '../membership/store.js';

const { sessionVersion } = createSessionTokens({});

export function createPushEngine({
  DATA, ORIGIN, SECURE, db, fs,
  livePresence, path, readStateCached, saveDb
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
  let sendSlotsInUse = 0;
  const sendWaiters = [];
  function acquireSendSlot() {
    if (sendSlotsInUse < PUSH_SEND_SLOTS) { sendSlotsInUse++; return Promise.resolve(); }
    return new Promise(resolve => sendWaiters.push(resolve));
  }
  function releaseSendSlot() {
    const next = sendWaiters.shift();
    if (next) next();            // the slot goes straight to the waiter, so the count never dips
    else sendSlotsInUse--;
  }

  function parseAllowedPrivateIps(raw) {
    const list = new net.BlockList();
    for (const entry of String(raw || '').split(/[\s,]+/).filter(Boolean)) {
      const [from, to] = entry.split('-');
      const [addr, prefix] = entry.split('/');
      const family = net.isIPv6(addr) || net.isIPv6(from) ? 'ipv6' : 'ipv4';
      try {
        if (to !== undefined) list.addRange(from, to, family);
        else if (prefix !== undefined && /^\d{1,3}$/.test(prefix)) list.addSubnet(addr, +prefix, family);
        else if (net.isIP(entry)) list.addAddress(entry, family);
        else throw new Error('not an address, range or CIDR block');
      } catch {
        log.warn(`ALLOWED_PRIVATE_IPS entry "${entry.slice(0, 60)}" is not a valid address, range or CIDR block — ignored`);
      }
    }
    return list;
  }
  const ALLOWED_PRIVATE_IPS = parseAllowedPrivateIps(envValue('ALLOWED_PRIVATE_IPS'));

  function isAllowedPrivateAddr(v) {
    const family = net.isIPv6(v) ? 'ipv6' : net.isIPv4(v) ? 'ipv4' : null;
    return family !== null && ALLOWED_PRIVATE_IPS.check(v.replace(/%.*$/, ''), family);
  }

  function isPrivateAddr(ip) {
    const v = String(ip).toLowerCase();
    if (isAllowedPrivateAddr(v)) return false;
    const m4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(v);
    if (m4) {
      const a = +m4[1], b = +m4[2];
      if (a === 0 || a === 10 || a === 127) return true;            // this-network, private, loopback
      if (a === 169 && b === 254) return true;                      // link-local (cloud metadata)
      if (a === 172 && b >= 16 && b <= 31) return true;             // private
      if (a === 192 && b === 168) return true;                      // private
      if (a === 192 && b === 0) return true;                        // 192.0.0.0/24, 192.0.2.0/24
      if (a === 100 && b >= 64 && b <= 127) return true;            // CGNAT
      if (a >= 224) return true;                                    // multicast + reserved
      return false;
    }
    // IPv6 is judged on its eight groups, never on the text: the same address arrives as
    // `::ffff:127.0.0.1` from dns.lookup, as `::ffff:7f00:1` from new URL, and in whatever
    // spelling a caller chose, and a rule keyed to one spelling misses the others.
    const g = ipv6Groups(v);
    if (!g) return false;
    if (g.slice(0, 5).every(x => x === 0) && g[5] === 0xffff) {     // IPv4-mapped IPv6
      return isPrivateAddr(`${g[6] >> 8}.${g[6] & 255}.${g[7] >> 8}.${g[7] & 255}`);
    }
    if (g.slice(0, 7).every(x => x === 0) && g[7] <= 1) return true; // unspecified, loopback
    if ((g[0] & 0xffc0) === 0xfe80) return true;                    // link-local fe80::/10
    if ((g[0] & 0xfe00) === 0xfc00) return true;                    // unique local fc00::/7
    return false;
  }

  // Same shape as dns.lookup, so https.Agent can use it directly.
  function guardedLookup(hostname, options, cb) {
    dns.lookup(hostname, options, (err, address, family) => {
      if (err) return cb(err);
      const list = Array.isArray(address) ? address : [{ address, family }];
      if (list.some(a => isPrivateAddr(a.address))) {
        return cb(Object.assign(new Error('refusing to connect to a private address: ' + hostname), { code: 'EPUSHBLOCKED' }));
      }
      cb(null, address, family);
    });
  }
  const PUSH_AGENT = new https.Agent({ lookup: guardedLookup, keepAlive: false });

  // Cheap pre-check so a bad endpoint is refused at subscribe time with a useful message, rather
  // than silently never delivering. For a hostname PUSH_AGENT is what actually enforces the address
  // rule; for a literal address this is the check, which is why sendPush runs it again.
  function pushEndpointError(raw) {
    let u;
    try { u = new URL(String(raw || '')); } catch { return 'endpoint is not a valid URL'; }
    if (u.protocol !== 'https:') return 'endpoint must be an https:// URL';
    if (u.username || u.password) return 'endpoint must not carry credentials';
    // A literal address is judged right here — and only here: Node hands a literal straight to
    // connect() without consulting the Agent's lookup. Hostnames are left to PUSH_AGENT, which is
    // the check that has to hold against rebinding.
    const host = u.hostname.replace(/^\[|\]$/g, '');
    if (/^[0-9.]+$/.test(host) || host.includes(':')) {
      if (isPrivateAddr(host)) return 'endpoint must not point at a private address';
    }
    return null;
  }

  // `deviceId` narrows the send to the subscriptions one browser registered (the rest-timer alert
  // belongs to the device that started the rest, #348); a subscription stored without one (an
  // older client) still gets everything, as before. A resting device with no subscription of its
  // own gets nothing: the phone in the bag must not ring for a rest timed on the desktop. The
  // client re-sends its subscription with its id on every boot, so an id that changed heals there.
  // The wrapper is only the burst accounting below sendPushNow; a throw there must not strand the
  // count, or the pruning it is supposed to flush would never be written.
  async function sendPush(userId, payload, deviceId, stillActive = () => true) {
    sendsInFlight++;
    try { return await sendPushNow(userId, payload, deviceId, stillActive); }
    finally { sendsInFlight--; schedulePruneSave(); }
  }

  async function sendPushNow(userId, payload, deviceId, stillActive) {
    const category = payload.category || (['membership-expiry', 'coach-proposal'].includes(payload.tag) ? 'service' : null);
    const user = db.users.find(u => u.id === userId);
    const now = new Date();
    const promotional = category === 'offers' || category === 'return';
    const interval = promotional ? PROMOTION_INTERVAL : category === 'announcements' || payload.tag === 'membership-expiry' ? DAY : 0;
    const budget = promotional ? 'promotion' : payload.tag === 'membership-expiry' ? 'membership' : category;
    if (interval && (!user || now - (user.pushSent?.[budget] || 0) < interval)) return { eligible: 0, accepted: 0 };
    if (user?.banned || user?.disabled) return { eligible: 0, accepted: 0 };
    if (payload.expiresAt && payload.expiresAt <= now.getTime()) return { eligible: 0, accepted: 0 };
    let quiet = false;
    let subs = db.subs.filter(s => {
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
          await acquireSendSlot();
          try {
            if (!db.subs.includes(sub) || !stillActive()) continue;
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
          await acquireSendSlot();
          try {
            if (!stillActive() || (category === 'medication' &&
                (!db.subs.includes(sub) || payload.expiresAt <= Date.now()))) continue;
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
  // A device id is what the browser made up for itself (lib/app/push.js): one short token per browser
  // profile, nothing identifying. Anything else is treated as absent.
  const deviceIdOf = v => (typeof v === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(v) ? v : undefined);

  // "Workout planned today" reminder — one per user per day, at their chosen time.
  // effectiveRoutineId (queue-aware) lives in ./queue.js — see there for the DONE RULE.
  // Computes "now" in an arbitrary IANA zone (e.g. "Europe/Lisbon") instead of the server's own —
  // each user's reminder fires by their own clock, wherever they and their phone actually are.
  function userNow(tz) {
    try {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: tz, hour12: false,
        year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
      }).formatToParts(new Date());
      const g = t => parts.find(p => p.type === t)?.value;
      const date = `${g('year')}-${g('month')}-${g('day')}`;
      // Weekday is derived from the zone's own date, not the server's — a Sunday-evening review
      // has to be Sunday where the user is, which is what the reminder already assumes for time.
      return { date, hhmm: `${g('hour')}:${g('minute')}`, weekday: new Date(date + 'T12:00:00Z').getUTCDay() };
    } catch { return null; } // unknown/invalid tz string — skip this user rather than guess
  }
  // The tick used to want the exact minute: `reminder.time === now.hhmm`, checked every 10 s. Any
  // restart, redeploy or stalled event loop across that one minute lost the whole day's reminder —
  // "sometimes it just doesn't come". A reminder that is due is now sent for up to this many
  // minutes after its time, once per local date (`user.lastReminder`); later than that it is
  // skipped rather than delivered at a time nobody asked for.
  const REMINDER_WINDOW_MIN = 15;
  // How often the tick looks. 10 s keeps a reminder within ~9 s of its minute; the tests shorten it.
  const REMINDER_TICK_MS = Math.max(50, envNumber('REMINDER_TICK_MS', 10000));
  const hhmmToMin = v => {
    const m = /^(\d{2}):(\d{2})$/.exec(v || '');
    return m ? Number(m[1]) * 60 + Number(m[2]) : NaN;
  };
  // Minutes since the reminder's time on the user's clock; negative before it, NaN when either
  // side does not parse. Same-day only — a 23:55 reminder is not owed at 00:05 the next day.
  const minutesLate = (time, now) => hhmmToMin(now.hhmm) - hhmmToMin(time);
  // Missed-workout nudge (nudge.js): opt-in on top of the reminder, so it needs everything the
  // reminder does (a push subscription, the reminder on, a zone). Owed from 20:00 — or 2 h after the
  // reminder — until 21:30 on the user's clock, the same catch-up idea as the reminder's window: a
  // restart inside the evening still sends it. Once per local date (`user.lastNudge`), never while
  // a workout is on screen, and nudgeFor() decides the day and the back-off.
  // Returns whether it marked the user: the sweep writes db.json once for everyone it marked, not
  // once per mark (see the tick below).
  function nudgeTick(user, S, now) {
    if (!S.reminder.nudge || user.lastNudge === now.date) return false;
    if (!nudgeWindowOpen(S.reminder.time, now.hhmm)) return false;
    if (livePresence(user.id)) return false; // a session is under way — today's workout in the making
    const rid = nudgeFor(S, now.date);
    if (!rid) return false;
    const routine = (S.routines || []).find(r => r?.id === rid);
    log.log('nudge firing', user.id, rid);
    user.lastNudge = now.date;
    sendPush(user.id, nudgePush(S.lang, toneOf(S.reminder), routine, now.date));
    return true;
  }
  setInterval(() => {
    /* One pass over the subscriptions for the whole sweep: `db.subs.some(...)` per user is a scan
       of every subscription of every other profile, which at 500 profiles × 500 subscriptions
       measured 5.3 ms of the 10 s tick doing nothing but re-answering the same question. */
    const subscribed = new Set();
    for (const s of db.subs) if (s.platform !== 'android') subscribed.add(s.userId);
    let marked = false;
    for (const user of db.users) {
      if (!subscribed.has(user.id)) continue;
      // One user's state file is one user's problem: a shape this tick cannot read is logged and
      // skipped, not allowed to take the process — and everyone else's reminders — down with it.
      // PUT /api/data refuses the obvious shapes, but a file already on disk answers to nobody.
      try {
        const S = readStateCached(user.id);
        if (!S?.reminder?.on) continue;
        const now = userNow(S.reminder.tz || 'UTC');
        if (!now) continue;
        if (nudgeTick(user, S, now)) marked = true;
        const late = minutesLate(S.reminder.time, now);
        if (!(late >= 0 && late <= REMINDER_WINDOW_MIN)) continue;
        if (user.lastReminder === now.date) continue;
        if ((S.workouts || []).some(w => w?.d === now.date)) continue;
        if (excusedOn(S, now.date)) continue; // noted as sick, away, … (nudge.js excusedOn)
        const rid = effectiveRoutineId(S, now.date);
        if (!rid) continue; // rest day — nothing planned
        const routine = (S.routines || []).find(r => r?.id === rid);
        log.log('reminder firing', user.id, rid);
        user.lastReminder = now.date;
        marked = true;
        sendPush(user.id, dayReminderPush(S.lang, routine));
      } catch (e) {
        log.error('reminder tick', user.id, e);
      }
    }
    /* One save for the whole sweep. saveDb is a synchronous rewrite of the full db — 20 ms at 500
       profiles — and inside the loop an 08:00 minute that marked 200 users blocked the event loop
       for four seconds, holding every request that arrived in that window behind it. The mark only
       has to survive a restart, and one write after the loop is the same durability for all of
       them; a crash mid-sweep now loses the whole sweep's marks, which means a duplicate reminder
       rather than a missed one. */
    if (marked) { try { saveDb(); } catch (e) { log.error('reminder tick: could not save db.json', e.message); } }
  // Checked every 10s (not 60s) — ticks aren't aligned to the top of the minute, so a 60s
  // interval could sit on your target minute for up to 59s before noticing. 10s caps that at ~9s.
  }, REMINDER_TICK_MS).unref();

  const membershipChecked = new Map();
  function membershipTick(user, tz, now) {
    const local = userNow(tz);
    if (!local || local.hhmm < '09:00' || local.hhmm >= '12:00' ||
        membershipChecked.get(user.id) === local.date) return;
    membershipChecked.set(user.id, local.date);
    const membership = loadMembershipStore(user.id)?.membership;
    const end = membership?.endDate;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(end || '') || user.pushSent?.membershipEnd === end) return;
    const days = (Date.parse(end) - Date.parse(local.date)) / DAY;
    if (!(days >= 0 && days <= 3)) return;
    sendPush(user.id, {
      title: 'Gym membership renewal',
      body: days ? 'Your gym pass expires within three days.' : 'Your gym pass expires today.',
      fa: { title: 'تمدید عضویت باشگاه', body: days ? 'تا پایان اعتبار عضویت باشگاه سه روز یا کمتر باقی مانده.' : 'اعتبار عضویت باشگاه امروز به پایان می‌رسد.' },
      category: 'service', tag: 'membership-expiry', membershipEnd: end,
      nativeOnly: true, url: '#/membership', expiresAt: now + 60 * 60 * 1000,
    }).then(result => {
      if (!result.eligible) membershipChecked.delete(user.id);
    }).catch(e => log.error('membership push', user.id, e.message));
  }

  if (sendFcm) setInterval(() => {
    const now = Date.now();
    const users = new Map(db.users.map(user => [user.id, user]));
    const devices = new Map();
    for (const sub of db.subs) {
      if (sub.platform !== 'android' || sub.sessionExpires <= now) continue;
      const current = devices.get(sub.userId);
      if (!current || sub.activeAt > current.activeAt) devices.set(sub.userId, sub);
    }
    for (const [uid, sub] of devices) {
      const user = users.get(uid);
      if (!user || user.disabled) continue;
      if (sub.prefs?.service) {
        try { membershipTick(user, sub.prefs.tz, now); }
        catch (e) { log.error('membership reminder tick', uid, e.message); }
      }
      const lastSeen = user?.lastSeen;
      if (!lastSeen || now - lastSeen < PROMOTION_INTERVAL || now - lastSeen > 30 * DAY ||
          (user.pushSent?.returnEpisode || 0) >= lastSeen || livePresence(uid)) continue;
      if (!sub.prefs?.return) continue;
      let planned = false;
      try {
        const date = userNow(sub.prefs.tz)?.date;
        planned = Boolean(date && effectiveRoutineId(readStateCached(uid) || {}, date));
      } catch (error) {
        log.error('Push return plan', error.message);
      }
      sendPush(uid, {
        title: 'Pick up with BioPad',
        body: planned ? 'Your training plan is ready. Open it to continue.' : 'Open Today to see your next steps.',
        fa: { title: 'دوباره با بیوپاد شروع کن', body: planned ? 'از صفحه برنامه تمرینی ادامه بده.' : 'صفحه امروز و قدم بعدی‌ات را ببین.' },
        tag: 'return-to-biopad', category: 'return', nativeOnly: true, url: planned ? '#/plan' : '#/home', episode: lastSeen,
      }).catch(e => log.error('return push', uid, e.message));
    }
  }, 15 * 60 * 1000).unref();

  let checkingCampaigns = false;
  setInterval(async () => {
    if (checkingCampaigns || !db.pushCampaigns) return;
    checkingCampaigns = true;
    try {
      const now = Date.now();
      for (const [id, job] of Object.entries(db.pushCampaigns)) {
        const row = (db.announcements || []).find(item => item.id === id);
        if (!row || !row.active || now >= job.expires) {
          if (row) row.pushState = 'finished';
          delete db.pushCampaigns[id];
          saveDb();
          continue;
        }
        if (job.scheduled > now) continue;
        const batch = job.pending.slice(0, 16);
        const results = await Promise.allSettled(batch.map(async uid => {
          const user = db.users.find(u => u.id === uid);
          if (!user || !announcementMatches(db, row.targetAudience, user,
            row.targetAudience === 'all' ? null : readStateCached(uid))) return null;
          return sendPush(uid, {
          title: row.title, body: row.content.slice(0, 140), tag: 'announcement-' + id,
          category: job.category, url: '#/notifications', expiresAt: job.expires,
          });
        }));
        if (db.pushCampaigns[id] !== job) continue;
        const deferred = batch.filter((uid, index) => results[index].value?.quiet);
        job.pending = [...job.pending.slice(batch.length), ...deferred];
        if (job.pending.length === deferred.length) job.scheduled = now + 60000;
        row.pushAccepted = (row.pushAccepted || 0) + results.filter(r => r.value?.accepted > 0).length;
        if (!job.pending.length) {
          row.pushState = 'finished';
          delete db.pushCampaigns[id];
        }
        saveDb();
      }
    } catch (error) {
      log.error('Push campaign queue', error.message);
    } finally { checkingCampaigns = false; }
  }, 10000).unref();

  return {
    vapid, MAX_SUBS_PER_USER, pushEndpointError, sendPush, scheduleRestTimer,
    cancelRestTimer, deviceIdOf, userNow, nativePushConfigured: () => Boolean(sendFcm)
  };
}
