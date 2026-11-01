/* Presence: who has a workout on screen right now. Clients heartbeat /api/activity and the admin
   dashboard reads the map; nothing here is ever persisted. Moved out of server.js unchanged. */

export function createPresenceBoard({
}) {
  /* ---------- live presence (in-memory) ---------- */
  // Clients heartbeat /api/activity while a workout is on screen; the admin dashboard reads who's
  // live. Purely ephemeral — never persisted. Expires shortly after the last ping.
  const presence = new Map();               // uid -> { name, exIdx, exTotal, setsDone, setsTotal, startedAt, updatedAt, hiddenAt? }
  const PRESENCE_TTL = 70000;               // ~3.5× the 20s client heartbeat
  // A "left" signal with reason `hidden` (the workout page went to the background) marks the row
  // away at that moment instead of dropping it. A phone locked between sets keeps the page running
  // and heartbeating, and the next heartbeat clears the mark, so the athlete never blinks off the
  // dashboard; an iOS home-screen app swiped away sends `hidden` and nothing after it, so it is gone
  // this long after instead of the full TTL. Two heartbeat intervals and 5 s: browsers throttle a
  // hidden page's timers, so its first heartbeat after the hide can run late, and one late
  // heartbeat must not take a locked phone off the list.
  const PRESENCE_HIDDEN_GRACE = 45000;
  // Whether a row counts as "training now". The one place that decides it: the admin list and the
  // sweep below both ask here.
  const presenceListed = (p, now) =>
    now - p.updatedAt < PRESENCE_TTL && (p.hiddenAt === undefined || now - p.hiddenAt < PRESENCE_HIDDEN_GRACE);
  function livePresence(uid) {
    const p = presence.get(uid);
    if (!p) return null;
    if (!presenceListed(p, Date.now())) { presence.delete(uid); return null; }
    const { hiddenAt: _away, ...live } = p;   // the mark is bookkeeping; the dashboard gets the row it always did
    return live;
  }
  setInterval(() => { const now = Date.now(); for (const [k, v] of presence) if (!presenceListed(v, now)) presence.delete(k); }, 30000).unref();

  return {
    presence, livePresence
  };
}
