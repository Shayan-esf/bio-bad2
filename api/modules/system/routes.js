/* Instance surface: version, health, public config, and the activity heartbeat.
   Moved out of server.js unchanged; the dependency bag is assembled by the entry point. */
import { envValue } from '../../kernel/config.js';

export function systemRoutes({
  ALLOW_GUEST, DEFAULT_LANG, INVITE_ONLY, MEDIA_LIMITS, MEDIA_ON,
  PASSWORD_LOGIN, antiCrawl, coachConfig, dataWritable, db, json,
  mediaConfig, presence, readBody, readSession, requireAdmin, text
}) {
  return {
    // Version info for client update verification
    'GET /api/version': async (req, res) => {
      const version = envValue('APP_VERSION', '1.4.0');
      const releaseVersion = envValue('APP_RELEASE_VERSION', '');
      const releasedAt = envValue('APP_RELEASED_AT', '');
      const downloadUrl = envValue('APP_DOWNLOAD_URL', '');
      let update = null;
      try {
        const url = new URL(downloadUrl);
        if (/^\d+\.\d+\.\d+$/.test(releaseVersion) && Number.isFinite(Date.parse(releasedAt)) && url.protocol === 'https:') {
          update = { version: releaseVersion, releasedAt, downloadUrl };
        }
      } catch {}
      json(res, 200, {
        version,
        build: envValue('APP_BUILD', null),
        update,
        uptime: Math.floor(process.uptime()),
        time: Date.now()
      });
    },

    // 503 rather than a flag in a 200: the container healthcheck is `wget --spider`, which reads
    // the status and nothing else, and an instance that cannot write its data directory is exactly
    // what "unhealthy" is for. The 200 keeps the shape it had, plus the flag it is now asserting.
    'GET /api/health': async (req, res) => {
      if (!dataWritable()) return json(res, 503, { ok: false, writable: false });
      json(res, 200, { ok: true, users: db.users.length, writable: true, uptime: Math.floor(process.uptime()) });
    },

    // Public config the login screen needs before anyone is signed in. `coach` is absent unless
    // the instance has both switched the Coach on and successfully connected a provider — the
    // single flag every piece of Coach UI hangs off, so an unconfigured instance is byte-for-byte
    // the app it was before the feature existed.
    'GET /api/config': async (req, res) => {
      // The Coach block names the provider this instance is wired to — the same fact
      // /api/coach/disclosure refuses to hand out without a session, and for the same reason: on an
      // invite-only instance, which model this box talks to is nobody's business who has not been
      // let in. The two flags above it are what the login screen and the pre-login boot read
      // (invite code field, "continue without account"), so those stay public.
      //
      // Every Coach consumer on the client side already requires a signed-in user before it looks
      // at this block (lib/coach/coach.js coachAvailable), so nothing that could render loses anything.
      //
      // A signed-in caller always gets the key, even on an instance with no Coach, where it is
      // null. The client caches this answer for the page load and has to know whether the copy it
      // holds was made for a session: without the key it cannot tell "no Coach here" from "you
      // were not signed in when you asked", and would re-ask on every sign-in on every instance
      // that has no Coach. The key's absence is that answer.
      const posthogKey = envValue('POSTHOG_KEY', '').trim();
      const posthogHost = envValue('POSTHOG_HOST', 'https://us.i.posthog.com').trim().replace(/\/+$/, '');
      json(res, 200, {
        invite_only: INVITE_ONLY, allow_guest: ALLOW_GUEST,
        // Only when on, so an instance without passwords answers exactly as it did before (#118).
        ...(PASSWORD_LOGIN ? { password_login: true } : {}),
        // Public: the sign-in screen is the first thing that reads it.
        ...(DEFAULT_LANG ? { default_lang: DEFAULT_LANG } : {}),
        // Public like the two flags above: the caps are not a secret, and the absence of the
        // block is how the app knows this server does not take photos and videos at all.
        ...(MEDIA_ON ? { media: mediaConfig(MEDIA_LIMITS) } : {}),
        // Optional PostHog analytics config: omitted when POSTHOG_KEY is unset so self-hosted
        // installs stay byte-for-byte telemetry-free.
        ...(posthogKey ? { analytics: { provider: 'posthog', key: posthogKey, host: '/api/analytics', uiHost: posthogHost.replace(/\.i\.posthog\.com$/i, '.posthog.com') } } : {}),
        ...(readSession(req) ? { coach: coachConfig.publicConfig() } : {})
      });
    },

    // Live-workout heartbeat: client pings while a workout is on screen; { active:false } drops it,
    // except with reason `hidden`, which marks it away (see PRESENCE_HIDDEN_GRACE). `navigated`,
    // `closed`, and no reason at all (older clients), drop it at once.
    'POST /api/activity': async (req, res) => {
      const user = readSession(req);
      if (!user) return json(res, 401, { error: 'not signed in' });
      const body = await readBody(req);
      if (body.active) {
        // a fresh row, which also clears any hidden mark
        presence.set(user.id, {
          name: text(body.name).slice(0, 60),
          exIdx: +body.exIdx || 0, exTotal: +body.exTotal || 0,
          setsDone: +body.setsDone || 0, setsTotal: +body.setsTotal || 0,
          startedAt: +body.startedAt || Date.now(),
          updatedAt: Date.now()
        });
      } else if (body.reason === 'hidden') {
        // The first mark stands: a repeat without a heartbeat between cannot stretch the grace.
        const p = presence.get(user.id);
        if (p && p.hiddenAt === undefined) p.hiddenAt = Date.now();
      } else presence.delete(user.id);
      json(res, 200, { ok: true });
    },

    'GET /api/client/challenge': async (req, res) => {
      if (!antiCrawl) return json(res, 200, { ok: true, challenge: null });
      return antiCrawl.handleChallenge(req, res);
    },

    'POST /api/client/attest': async (req, res) => {
      if (!antiCrawl) return json(res, 200, { ok: true, token: null });
      return antiCrawl.handleAttest(req, res, readBody);
    },

    'GET /api/admin/security/anti-crawl': async (req, res) => {
      if (!requireAdmin(req, res)) return;
      return json(res, 200, { ok: true, antiCrawl: antiCrawl ? antiCrawl.stats() : null });
    },

  };
}
