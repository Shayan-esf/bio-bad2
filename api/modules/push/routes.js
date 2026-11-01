/* Push notifications: the browser subscription, its state, a test send, and the rest timer.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */

export function pushRoutes({
  MAX_SUBS_PER_USER, cancelRestTimer, db, deviceIdOf, json,
  pushEndpointError, readBody, readSession, readStateCached, saveDb,
  scheduleRestTimer, sendPush, testPush, vapid
}) {
  return {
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
      const mine = db.subs.filter(s => s.userId === user.id);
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
