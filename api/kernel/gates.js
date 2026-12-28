/* The instance's gates, in the order they must run: the origin check, the sign-in budgets, the
   Ghost Mode read-only guard, the disabled-account block, and the error classes a feature module
   raises as part of its contract. Moved out of server.js; the pipeline asks them before and after
   each handler. */
import { MediaError } from '../media.js';
import { createWindow } from '../rate-limit.js';
import { BusyError } from '../password.js';
import { log } from './log.js';

export function createGates({
  ADDR_FAILS, AUTH_BURST, ORIGIN, THROTTLED,
  antiCrawl, audit, csrfOk, json, limitAddress, sessionOf, tooMany, userFromToken
}) {
  // Ghost read audits are rate-limited per (admin, target, route): one line per fifteen seconds,
  // so a dashboard that polls a profile does not fill the log with the same view.
  const ghostReads = new Map();
  const chatBudget = createWindow({ max: 30, windowMs: 60000 });
  const evalBudget = createWindow({ max: 1, windowMs: 60000 });
  const calorieAiBudget = createWindow({ max: 15, windowMs: 60000 });
  const calorieWriteBudget = createWindow({ max: 10, windowMs: 60000 });
  const receiptBudget = createWindow({ max: 5, windowMs: 600000 });
  const referralBudget = createWindow({ max: 10, windowMs: 600000 });
  const budgets = new Map([
    ['POST /api/assistant/chat', chatBudget],
    ['POST /api/assistant/chat-stream', chatBudget],
    ['POST /api/assistant/eval/run', evalBudget],
    ['POST /api/calorie/scan', calorieAiBudget],
    ['POST /api/calorie/scan-label', calorieAiBudget],
    ['POST /api/calorie/suggest', calorieAiBudget],
    ['POST /api/calorie/barcode', calorieWriteBudget],
    ['POST /api/subscription/receipt-request', receiptBudget],
    ['POST /api/referrals/apply', referralBudget],
    ['POST /api/referrals/redeem-offer', referralBudget],
  ]);

  function beforeRoute(req, res, key) {
    if (!csrfOk(req, key)) {
      // Logged, not audited: this is reachable without a session, and an audit entry per attempt
      // would let anyone fill the log. An operator who has genuinely mis-set ORIGIN needs to see
      // the mismatch, and the container log is where they will look.
      log.warn('refused cross-origin', key, 'origin=' + req.headers.origin, 'expected=' + ORIGIN);
      json(res, 403, { error: 'cross-origin request refused' });
      return true;
    }
    const budget = budgets.get(key);
    if (budget) {
      const wait = budget.take(limitAddress(req));
      if (wait) { tooMany(res, wait); return true; }
    }
    // After the origin check, so a forged request spends nobody's budget. The password routes only
    // (see the sign-in throttle).
    if (key in THROTTLED) {
      const addr = limitAddress(req);
      const kind = THROTTLED[key];
      const wait = AUTH_BURST.take(addr) || (kind ? ADDR_FAILS.retryAfter(kind + '|' + addr) : 0);
      if (wait) { tooMany(res, wait); return true; }
    }

    /* Ghost Mode (Impersonation) Strict Read-Only Guard & View Audit: */
    const ghostSession = sessionOf(req);
    if (ghostSession?.isGhost) {
      const isSafeMethod = req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS';
      const isGhostExit = key === 'POST /api/admin/impersonate/exit';
      if (!isSafeMethod && !isGhostExit) {
        audit(req, 'admin.impersonate.blocked', {
          user: ghostSession.ghostAdmin,
          target: ghostSession.user,
          msg: `مسدودسازی تغییر در حالت Ghost Mode: ${key}`,
          act: key
        });
        json(res, 403, {
          error: 'حالت بازدید کاربر (Ghost Mode) کاملاً فقط‌خواندنی است. امکان هیچ‌گونه تغییر، ثبت یا ویرایش داده وجود ندارد.',
          code: 'ghost_mode_read_only',
          readOnly: true
        });
        return true;
      }

      // Audit reads of user state and sensitive data (rate-limited per endpoint):
      if (key === 'GET /api/data' || key === 'GET /api/me' || key.startsWith('GET /api/account') || key.startsWith('GET /api/media')) {
        const auditKey = `${ghostSession.ghostAdmin.id}:${ghostSession.user.id}:${key}`;
        const now = Date.now();
        if (now - (ghostReads.get(auditKey) || 0) > 15000) {
          ghostReads.set(auditKey, now);
          audit(req, 'admin.impersonate.view', {
            user: ghostSession.ghostAdmin,
            target: ghostSession.user,
            msg: `مشاهده اطلاعات کاربر: ${key}`,
            act: key
          });
        }
      }
    }

    /* Banned / Disabled user strict guard: */
    if (!key.startsWith('POST /api/admin/') && !key.startsWith('GET /api/admin/') && key !== 'POST /api/logout') {
      const rawUser = userFromToken(req);
      if (rawUser && rawUser.disabled) {
        json(res, 403, {
          error: 'حساب کاربری شما مسدود شده است',
          code: 'account_disabled',
          disabled: true,
          banned: true,
          reason: rawUser.banReason || '',
          banDate: rawUser.banDate || null,
          bannedBy: rawUser.bannedBy || null,
          user: { id: rawUser.id, name: rawUser.name }
        });
        return true;
      }
    }
    if (antiCrawl?.check(req, res, key)) return true;
    return false;
  }

  /* Errors a feature module raises as part of its contract: the caller's to act on, never a
     logged 500. Anything else falls through to the pipeline's own 500. */
  function handleError(e, req, res, key) {
    // A refused upload or a missing file: the caller's to act on, never a logged 500.
    if (e instanceof MediaError) {
      if (!res.headersSent) json(res, e.status, { error: e.message, code: e.code, ...e.extra }, e.headers);
      return true;
    }
    // Every scrypt slot and the short queue behind them are taken (password.js).
    if (e instanceof BusyError) {
      if (!res.headersSent) json(res, 503, { error: 'the server is busy, try again in a moment', code: 'busy' }, { 'Retry-After': '2' });
      return true;
    }
    return false;
  }

  return { beforeRoute, handleError };
}
