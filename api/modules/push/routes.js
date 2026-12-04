import { normalizePushPreferences } from './policy.js';

export function pushRoutes({
  MAX_SUBS_PER_USER, cancelRestTimer, db, deviceIdOf, json,
  pushEndpointError, readBody, readSession, readStateCached, saveDb,
  scheduleRestTimer, sendPush, testPush, vapid, nativePushConfigured, sessionOf, sessionVersion
}) {
  return {
    'POST /api/push/android': async (req, res) => {
      const session = sessionOf(req);
      if (!session?.bearer || session.isGhost) return json(res, 401, { error: 'mobile session required' });
      const user = session.user;
      const body = await readBody(req);
      const id = deviceIdOf(body.deviceId);
      if (!id) return json(res, 400, { error: 'invalid device ID' });
      if (body.events !== undefined) {
        if (!Array.isArray(body.events) || body.events.length > 100) return json(res, 400, { error: 'invalid events' });
        const now = Date.now();
        db.pushActivity ||= {};
        for (const entry of body.events) {
          const { tag, event } = entry || {};
          if (typeof tag !== 'string' || !/^(?:announcement-ann_[a-f0-9]{8}|workout-\d{4}-\d{2}-\d{2})$/.test(tag) ||
              !['shown', 'opened', 'started', 'snoozed'].includes(event)) continue;
          if (tag.startsWith('announcement-')) {
            if (!['shown', 'opened'].includes(event) ||
                !(db.announcements || []).some(row => 'announcement-' + row.id === tag && row.sendPush)) continue;
          } else {
            const day = Date.parse(tag.slice('workout-'.length));
            if (!Number.isFinite(day) || day < now - 31 * 86400000 || day > now + 86400000 || event === 'shown') continue;
          }
          const key = JSON.stringify([user.id, tag, event]);
          db.pushActivity[key] ||= { tag, event, at: now };
        }
        for (const [key, event] of Object.entries(db.pushActivity)) {
          if (event.at < now - 30 * 86400000) delete db.pushActivity[key];
        }
        saveDb();
        return json(res, 200, { ok: true });
      }
      const mine = s => s.platform === 'android' && s.userId === user.id && s.deviceId === id;
      if (body.enabled === false) {
        const remaining = db.subs.filter(s => !mine(s));
        if (remaining.length !== db.subs.length) { db.subs = remaining; saveDb(); }
        return json(res, 200, { ok: true, subscribed: false });
      }
      if (!nativePushConfigured()) return json(res, 503, { error: 'Android push is unavailable', code: 'push-unconfigured' });
      const token = body.token;
      if (typeof token !== 'string' || !/^[\w:.-]{20,4096}$/.test(token)) return json(res, 400, { error: 'invalid registration token' });
      const prefs = normalizePushPreferences(body.prefs || {});
      const prior = db.subs.find(mine);
      const activeAt = Date.now();
      const version = sessionVersion(user);
      if (prior?.token !== token || JSON.stringify(prior.prefs) !== JSON.stringify(prefs) ||
          prior.version !== version || prior.sessionExpires !== session.exp || activeAt - prior.activeAt > 3600000) {
        const other = db.subs.filter(s => s.platform !== 'android' || (!mine(s) && s.token !== token));
        const owned = other.filter(s => s.platform === 'android' && s.userId === user.id);
        const drop = new Set(owned.slice(0, Math.max(0, owned.length - MAX_SUBS_PER_USER + 1)));
        db.subs = other.filter(s => !drop.has(s));
        db.subs.push({ platform: 'android', userId: user.id, deviceId: id, token, prefs, version, sessionExpires: session.exp,
          activeAt, lastTestAt: prior?.lastTestAt });
        saveDb();
      }
      json(res, 200, { ok: true, subscribed: true });
    },

    'GET /api/push/public-key': async (req, res) => json(res, 200, { key: vapid.publicKey }),

    'POST /api/push/subscribe': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { error: 'not signed in' });
      const body = await readBody(req);
      const sub = body.subscription;
      if (!sub?.endpoint || !sub?.keys?.p256dh || !sub?.keys?.auth) return json(res, 400, { error: 'invalid subscription' });
      const bad = pushEndpointError(sub.endpoint);
      if (bad) return json(res, 400, { error: bad });
      // Only the two keys the push protocol needs are kept: `sub` is caller-supplied and would
      // otherwise put arbitrary fields into db.json, which every admin route reads back out.
      const keys = { p256dh: String(sub.keys.p256dh), auth: String(sub.keys.auth) };
      const deviceId = deviceIdOf(body.deviceId);
      // An upsert: the client re-sends its subscription on every boot (lib/app/push.js) so a row this
      // instance lost — pruned after a dead send, a rebuilt db.json — comes back without anyone
      // touching Settings. The same endpoint sent again keeps its original `created`.
      const prev = db.subs.find(s => s.endpoint === sub.endpoint);
      // No usable id in the request (none, or not a short token) leaves the id the row already
      // has: the request is a re-send, not a request to forget which device the row is.
      const storedDevice = deviceId || prev?.deviceId;
      db.subs = db.subs.filter(s => s.endpoint !== sub.endpoint);
      // A browser holds one subscription per device, so this cap is far above real use. Without
      // it a single account could pile up endpoints without limit — every one of them a target
      // sendPush() would then contact, and a whole rewrite of db.json per addition.
      const mine = db.subs.filter(s => s.userId === user.id && s.platform !== 'android');
      if (mine.length >= MAX_SUBS_PER_USER) {
        const drop = new Set(mine.slice(0, mine.length - MAX_SUBS_PER_USER + 1).map(s => s.endpoint));
        db.subs = db.subs.filter(s => !drop.has(s.endpoint));
      }
      db.subs.push({ userId: user.id, endpoint: sub.endpoint, keys, ...(storedDevice ? { deviceId: storedDevice } : {}), created: prev?.created || new Date().toISOString() });
      saveDb();
      json(res, 200, { ok: true });
    },

    // Whether this instance still holds the caller's subscription for `endpoint`. The browser's
    // side (PushManager.getSubscription) says nothing about ours — a row pruned after a dead send
    // leaves the browser subscribed to nowhere — so Settings asks here before it shows "on".
    // A stored row also says which device it is filed under, `null` for none: a row from before
    // device ids, or one the worker re-sent without its id, sends that device's rest-timer alert
    // to every device of the account (sendPush), and the client re-sends its subscription with its
    // id when this is not its own.
    'GET /api/push/status': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { error: 'not signed in' });
      const endpoint = new URL(req.url, 'http://x').searchParams.get('endpoint') || '';
      const row = db.subs.find(s => s.userId === user.id && s.endpoint === endpoint);
      json(res, 200, row ? { subscribed: true, deviceId: row.deviceId || null } : { subscribed: false });
    },

    'POST /api/push/unsubscribe': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { error: 'not signed in' });
      const body = await readBody(req);
      db.subs = db.subs.filter(s => !(s.userId === user.id && s.endpoint === body.endpoint));
      saveDb();
      json(res, 200, { ok: true });
    },

    'POST /api/push/test': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { error: 'not signed in' });
      const body = await readBody(req);
      if (body.android === true) {
        const id = deviceIdOf(body.deviceId);
        if (!id) return json(res, 400, { error: 'invalid device ID' });
        const sub = db.subs.find(s => s.platform === 'android' && s.userId === user.id && s.deviceId === id);
        if (!sub) return json(res, 409, { error: 'this device is not registered' });
        if (Date.now() - (sub.lastTestAt || 0) < 30000) return json(res, 429, { error: 'try again in 30 seconds' });
        sub.lastTestAt = Date.now();
        const message = sub.prefs.fa
          ? { title: 'بیوپاد', body: 'اعلان آزمایشی این دستگاه', tag: 'test' }
          : { ...testPush('en'), title: 'BioPad' };
        const result = await sendPush(user.id, { ...message, category: 'test', nativeOnly: true, url: '#/notifications' }, id);
        return json(res, result.accepted ? 200 : 503, { ok: result.accepted > 0 });
      }
      await sendPush(user.id, testPush(readStateCached(user.id)?.lang));
      json(res, 200, { ok: true });
    },

    'POST /api/push/rest-timer': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { error: 'not signed in' });
      const body = await readBody(req);
      // Validated before it is clamped: the clamp used to run first, which turned a missing or
      // unusable value into a 1-second push and made the 400 below unreachable. `Number()` only
      // on a number or a string — on an object it can throw.
      const raw = body.seconds;
      const n = typeof raw === 'number' || typeof raw === 'string' ? Number(raw) : NaN;
      if (!(n >= 1)) return json(res, 400, { error: 'seconds required' });
      const sec = Math.min(3600, Math.round(n));
      scheduleRestTimer(user.id, deviceIdOf(body.deviceId), sec, readStateCached(user.id)?.lang);
      json(res, 200, { ok: true });
    },

    'POST /api/push/rest-timer/cancel': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { error: 'not signed in' });
      const body = await readBody(req);
      cancelRestTimer(user.id, deviceIdOf(body.deviceId));
      json(res, 200, { ok: true });
    },

  };
}
