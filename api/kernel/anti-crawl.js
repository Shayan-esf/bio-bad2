/* Multi-layer Anti-Crawl & Anti-Cheat Guard for dataset endpoints and exercise media.
 * Covers honeypot/canary traps, pagination caps, IP+User+/24 budgets, behavioral sweeps,
 * adaptive SHA-256 PoW + HMAC anti-replay, forensic trace tags, and signed media URLs.
 */
import { createCrawlBudgets } from './anti-crawl-budgets.js';
import { evaluateEnvProof } from './anti-crawl-env.js';
import { isCanaryId, isHoneypotPath, policyForRoute } from './anti-crawl-policy.js';
import { createSignalTracker } from './anti-crawl-signals.js';
import { createAttestation } from './anti-crawl-token.js';
import { createMediaSigner } from './media-sign.js';
import { log } from './log.js';

const MINUTE = 60_000;

export function createAntiCrawl({
  config, secret, limitAddress, sessionOf, isAdmin = () => false, audit, json, now = Date.now,
}) {
  const ac = config?.ANTI_CRAWL || {};
  const enabled = ac.enabled !== false;
  const strict = Boolean(ac.strict);
  const baseDifficulty = Number.isFinite(ac.powDifficulty) ? ac.powDifficulty : 12;

  const signals = createSignalTracker({ now });
  const attestation = createAttestation({ secret, now, baseDifficulty });
  const budgets = createCrawlBudgets({ secret, now });
  const mediaSigner = createMediaSigner({ secret, origin: config?.ORIGIN || '', strict, now });

  const stats = { checked: 0, blockedBot: 0, blockedHeadless: 0, blockedSweep: 0, blockedRate: 0, blockedOffset: 0, blockedHoneypot: 0, blockedReplay: 0, subnetAlerts: 0, challenged: 0, attested: 0 };

  function recordViolation(req, ip, uid, code, details) {
    const retryAfter = budgets.strike(ip, uid);
    log.warn('[anti-crawl]', code, `ip=${ip}`, uid ? `uid=${uid}` : '', details || '');
    try { audit?.(req, 'security.anticrawl.blocked', { msg: `مسدودسازی خزش خودکار (${code}): ${details || ''}`.slice(0, 180), code }); } catch {}
    return retryAfter;
  }

  function check(req, res, key) {
    if (!enabled) return false;
    const ip = limitAddress ? limitAddress(req) : (req.socket?.remoteAddress || 'unknown');
    let url = null;
    try { url = new URL(req.url || '/', 'http://x'); } catch {}

    // 1. Honeypot path or canary ID trap
    const probedId = req.foodId || req.recipeId || req.barcodeCode || req.productId || req.courseId || req.coachId || req.rulesId || '';
    if ((url && isHoneypotPath(url.pathname)) || isCanaryId(probedId)) {
      stats.blockedHoneypot += 1;
      budgets.banHoneypot(ip);
      recordViolation(req, ip, null, 'honeypot', probedId ? `canary:${probedId}` : url.pathname);
      json(res, 403, { error: 'دسترسی غیرمجاز مسدود شد.', code: 'crawl_honeypot_blocked' });
      return true;
    }

    const policy = policyForRoute(key);
    if (!policy) return false;

    const sess = sessionOf ? sessionOf(req) : null;
    const user = sess?.user || null;
    if (user && isAdmin(user)) return false;

    stats.checked += 1;
    const uid = user?.id ? String(user.id) : null;
    const actorKey = uid ? `u:${uid}` : `ip:${ip}`;
    const ua = String(req.headers['user-agent'] || '');

    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
    res.setHeader('X-Dataset-Trace', budgets.makeTraceTag(actorKey));

    // 2. Active lockout / honeypot ban check
    const locked = budgets.activeBanSec(ip, uid);
    if (locked > 0) {
      stats.blockedRate += 1;
      json(res, 429, { error: 'دسترسی شما موقتاً به دلیل رفتار مشکوک به خزش خودکار محدود شده است.', code: 'crawl_locked', retryAfter: locked }, { 'Retry-After': String(locked) });
      return true;
    }

    // 3. Hard pagination offset cap
    if (policy.maxOffset != null && url) {
      const offset = Math.max(0, parseInt(url.searchParams.get('offset') || '0', 10) || 0);
      if (offset > policy.maxOffset) {
        stats.blockedOffset += 1;
        recordViolation(req, ip, uid, 'offset_limit', `${key} offset=${offset}`);
        json(res, 400, { error: 'سقف صفحه‌بندی برای محافظت از داده‌ها محدود شده است. لطفاً از جستجو یا فیلتر استفاده کنید.', code: 'crawl_offset_limit', maxOffset: policy.maxOffset });
        return true;
      }
    }

    // 4. Multi-window IP + User + /24 Subnet rate budgets
    const sub = budgets.trackSubnet(ip);
    if (sub.rotating) stats.subnetAlerts += 1;
    const wait = Math.max(
      budgets.checkBudget(`ip:${ip}`, policy),
      uid ? budgets.checkBudget(`u:${uid}`, policy) : 0,
      sub.rotating ? budgets.checkBudget(`sub:${sub.subnet}`, { ...policy, burstMax: Math.max(8, Math.floor(policy.burstMax / 2)) }) : 0
    );
    if (wait > 0) {
      stats.blockedRate += 1;
      const retry = Math.max(wait, recordViolation(req, ip, uid, 'rate_limit', `${key} wait=${wait}s`));
      json(res, 429, { error: 'تعداد درخواست‌های شما به این پایگاه داده بیش از حد مجاز است. کمی بعد تلاش کنید.', code: 'crawl_rate_limited', retryAfter: retry }, { 'Retry-After': String(retry) });
      return true;
    }

    // 5. Header consistency + behavioral anti-cheat scoring
    const evalRes = signals.evaluate(req, { actorKey, routeKey: key, policy, url });
    if (strict && evalRes.hardBot) {
      stats.blockedBot += 1;
      recordViolation(req, ip, uid, 'bot_signature', `${key} reasons=${evalRes.reasons.join(',')}`);
      json(res, 403, { error: 'دسترسی اسکریپت‌ها و ربات‌های خودکار به پایگاه داده مسدود است.', code: 'crawl_bot_blocked' });
      return true;
    }
    if (evalRes.score >= 70 && !evalRes.hardBot) {
      stats.blockedSweep += 1;
      const retry = recordViolation(req, ip, uid, 'behavioral_sweep', `${key} score=${evalRes.score} reasons=${evalRes.reasons.join(',')}`) || 60;
      json(res, 429, {
        error: 'الگوی استخراج خودکار داده شناسایی شد. دسترسی شما موقتاً محدود شده است.',
        code: 'crawl_sweep_detected', retryAfter: retry,
      }, { 'Retry-After': String(retry) });
      return true;
    }

    // 6. Signed PoW Token + Per-Request Anti-Replay Verification
    const needToken = (strict && policy.requireToken) || evalRes.score >= 45 || sub.rotating;
    if (needToken) {
      const checkTok = attestation.verifyToken(String(req.headers['x-client-token'] || ''), {
        ip, ua, method: req.method, rawUrl: req.url || '/',
        reqSig: String(req.headers['x-client-sig'] || ''),
        reqTs: String(req.headers['x-client-ts'] || ''),
        reqSeq: String(req.headers['x-client-seq'] || ''),
      });
      if (!checkTok.ok) {
        if (checkTok.cheat) {
          stats.blockedReplay += 1;
          recordViolation(req, ip, uid, checkTok.reason, `${key} anti-replay`);
          json(res, 403, { error: 'تلاش برای بازپخش یا دستکاری درخواست شناسایی و مسدود شد.', code: checkTok.reason });
          return true;
        }
        stats.challenged += 1;
        const extraDiff = (evalRes.score >= 30 ? 4 : 0) + (sub.rotating ? 4 : 0);
        const challenge = attestation.issueChallenge({ ip, ua, extraDifficulty: extraDiff });
        json(res, 428, {
          error: 'تأیید هویت مرورگر برای دریافت داده‌ها الزامی است.',
          code: 'crawl_challenge_required', reason: checkTok.reason, challenge,
        });
        return true;
      }
    }
    return false;
  }

  function handleChallenge(req, res) {
    const ip = limitAddress ? limitAddress(req) : (req.socket?.remoteAddress || 'unknown');
    const wait = budgets.challengeBurst.take(ip);
    if (wait) return json(res, 429, { error: 'درخواست‌های چالش بیش از حد مجاز است.', retryAfter: wait }, { 'Retry-After': String(wait) });
    const sub = budgets.trackSubnet(ip);
    const challenge = attestation.issueChallenge({ ip, ua: String(req.headers['user-agent'] || ''), extraDifficulty: sub.rotating ? 4 : 0 });
    return json(res, 200, { ok: true, challenge }, { 'Cache-Control': 'no-store' });
  }

  async function handleAttest(req, res, readBody) {
    const ip = limitAddress ? limitAddress(req) : (req.socket?.remoteAddress || 'unknown');
    const wait = budgets.challengeBurst.take(ip);
    if (wait) return json(res, 429, { error: 'درخواست‌های تأیید بیش از حد مجاز است.', retryAfter: wait }, { 'Retry-After': String(wait) });
    const body = (await readBody(req, 6144)) || {};
    const ua = String(req.headers['user-agent'] || '');
    const envCheck = evaluateEnvProof(body.env, ua);
    if (envCheck.hardHeadless) {
      stats.blockedHeadless += 1;
      recordViolation(req, ip, null, 'headless_browser', envCheck.reasons.join(','));
      return json(res, 403, { ok: false, error: 'مرورگر خودکار (Headless/WebDriver) مسدود شد.', code: 'crawl_headless_blocked' });
    }
    const result = attestation.attest({ nonce: body.nonce, ts: body.ts, diff: body.diff, sig: body.sig, solution: body.solution, ip, ua, quotaFactor: envCheck.quotaFactor });
    if (!result.ok) return json(res, 403, { ok: false, error: 'پاسخ چالش امنیتی نامعتبر است.', code: result.reason });
    stats.attested += 1;
    return json(res, 200, { ok: true, token: result.token, proofKey: result.proofKey, expiresIn: result.expiresIn, maxUses: result.maxUses }, { 'Cache-Control': 'no-store' });
  }

  function checkMediaAccess(filename, req, res) {
    const sess = sessionOf ? sessionOf(req) : null;
    if (sess?.user && isAdmin(sess.user)) return true;
    if (mediaSigner.isHotlink(req)) { stats.blockedBot += 1; json(res, 403, { error: 'دسترسی مستقیم از دامنه دیگر مجاز نیست.', code: 'media_hotlink_blocked' }); return false; }
    const v = mediaSigner.verifyUrl(filename, req.url || '/');
    if (!v.ok) { stats.blockedReplay += 1; json(res, 403, { error: 'لینک مدیا نامعتبر یا منقضی شده است.', code: `media_${v.reason}` }); return false; }
    return true;
  }

  const sweeper = setInterval(() => { signals.sweep(); attestation.sweep(); budgets.sweep(); }, 5 * MINUTE);
  sweeper.unref?.();
  return {
    check, handleChallenge, handleAttest, checkMediaAccess,
    signMediaUrl: (u, o) => mediaSigner.signUrl(u, o),
    signExercises: (ex, o) => mediaSigner.signExercises(ex, o),
    mediaOrigin: req => mediaSigner.allowedOrigin(req),
    stats: () => ({ ...stats, ...budgets.counts(), enabled, strict }),
    stop: () => clearInterval(sweeper),
  };
}
