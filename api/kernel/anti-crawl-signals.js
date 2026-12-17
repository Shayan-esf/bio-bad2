/* Advanced scraper & crawler signal analysis: header consistency + behavioral anti-cheat.
 *
 * Tuned for zero false positives on normal React SPA page boots (parallel mount fetches,
 * StrictMode double-effects, normal infinite scrolling) while aggressively catching:
 *  - Known HTTP scripting libraries, headless engines, and AI/SEO bots
 *  - Header contradictions (e.g., Sec-CH-UA Chromium on Firefox/Safari UA)
 *  - Sequential pagination offset sweeping (6+ distinct non-zero offsets)
 *  - Alphabetical prefix sweeping & full-dictionary query sweeping
 *  - Filter-combination matrix sweeping (bypassing offset caps via filter permutations)
 *  - Sequential ID / barcode / media enumeration
 *  - Per-route machine cadence AND robotic fixed-sleep jitter (e.g. time.sleep(1.5))
 *  - Rapid cross-dataset harvesting across 7+ distinct heavy dataset families
 */

const BOT_UA_RE = new RegExp(
  [
    'curl\\/', 'wget\\/', 'python-requests', 'python-urllib', 'httpx', 'aiohttp', 'scrapy',
    'go-http-client', 'java\\/', 'okhttp', 'axios\\/', 'node-fetch', 'undici', 'got\\/',
    'superagent', 'libwww-perl', 'guzzle', 'php\\/', 'postmanruntime', 'insomnia\\/',
    'httpie', 'headlesschrome', 'phantomjs', 'playwright', 'puppeteer', 'selenium',
    'webdriver', 'httrack', 'petalbot', 'bytespider', 'gptbot', 'claudebot', 'ccbot',
    'anthropic-ai', 'omgili', 'ahrefsbot', 'semrushbot', 'mj12bot', 'dotbot', 'bingbot',
    'yandexbot', 'baiduspider', 'dataforseobot', 'amazonbot', 'applebot-extended',
  ].join('|'),
  'i'
);

const SWEEP_WINDOW_MS = 10 * 60_000;
const FAMILY_WINDOW_MS = 2 * 60_000;
const MAX_ACTORS = 5000;
const FILTER_KEYS = ['category', 'subcatFa', 'dietTag', 'minProtein', 'maxFat', 'maxCarbs', 'maxKcal', 'maxMinutes', 'proteinSource', 'sortBy', 'onlyHighProtein'];

function trimMap(map, maxSize) {
  if (map.size < maxSize) return;
  const oldest = map.keys().next().value;
  if (oldest !== undefined) map.delete(oldest);
}

function isMobileAppRequest(req) {
  const auth = String(req.headers.authorization || '');
  const origin = String(req.headers.origin || '');
  const client = String(req.headers['x-app-client'] || '');
  return auth.startsWith('Bearer ') || client === 'opengym-mobile' || origin === 'https://localhost' || origin === 'capacitor://localhost';
}

function hasHeaderContradiction(req, ua) {
  const chUa = String(req.headers['sec-ch-ua'] || '').toLowerCase();
  const lowUa = ua.toLowerCase();
  return Boolean(chUa && chUa.includes('chrom') && (lowUa.includes('firefox/') || (lowUa.includes('safari/') && !lowUa.includes('chrome/'))));
}

function analyzeTiming(times) {
  if (times.length < 7) return { fast: false, roboticJitter: false };
  const recent = times.slice(-9);
  // Ignore sub-35ms parallel SPA mount / React StrictMode double-effect gaps.
  const gaps = [];
  for (let i = 1; i < recent.length; i++) {
    const d = recent[i] - recent[i - 1];
    if (d >= 35) gaps.push(d);
  }
  if (gaps.length < 6) return { fast: false, roboticJitter: false };
  const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length;
  const fast = mean < 200;
  if (mean > 6000) return { fast, roboticJitter: false };
  const variance = gaps.reduce((sum, g) => sum + (g - mean) ** 2, 0) / gaps.length;
  const stddev = Math.sqrt(variance);
  return { fast, roboticJitter: stddev < 65 && mean >= 200 };
}

export function createSignalTracker({ now = Date.now } = {}) {
  const actors = new Map();

  function getActor(actorKey) {
    const t = now();
    let st = actors.get(actorKey);
    if (!st) {
      trimMap(actors, MAX_ACTORS);
      st = { offsets: new Map(), prefixes: new Map(), queries: new Map(), filters: new Map(), itemIds: new Map(), families: new Map(), routeTimes: new Map(), lastSeen: t };
    } else {
      actors.delete(actorKey);
    }
    st.lastSeen = t;
    actors.set(actorKey, st);
    return st;
  }

  function pruneOld(map, cutoff) {
    for (const [k, ts] of map) if (ts < cutoff) map.delete(k);
  }

  function evaluate(req, { actorKey, routeKey, policy, url }) {
    const t = now();
    const reasons = [];
    let score = 0;
    let hardBot = false;

    const ua = String(req.headers['user-agent'] || '').trim();
    const mobile = isMobileAppRequest(req);

    if (!ua) { score += 70; hardBot = true; reasons.push('missing_ua'); }
    else if (BOT_UA_RE.test(ua)) { score += 85; hardBot = true; reasons.push('bot_ua'); }

    if (!mobile) {
      const fetchSite = String(req.headers['sec-fetch-site'] || '').toLowerCase();
      const fetchMode = String(req.headers['sec-fetch-mode'] || '').toLowerCase();
      const acceptLang = String(req.headers['accept-language'] || '').trim();
      if (fetchSite === 'cross-site') { score += 65; reasons.push('cross_site_fetch'); }
      else if (!fetchSite && !fetchMode) { score += 25; reasons.push('missing_sec_fetch'); }
      if (!acceptLang) { score += 20; reasons.push('missing_accept_lang'); }
      if (hasHeaderContradiction(req, ua)) { score += 45; reasons.push('header_contradiction'); }
    }

    // Passive UI-chrome endpoints (banners, categories, changelog) never feed behavioral sweep traps.
    if (policy.passive) return { score: Math.min(100, score), reasons, hardBot };

    const st = getActor(actorKey);
    const sweepCutoff = t - SWEEP_WINDOW_MS;

    if (policy.trackOffsets && url) {
      const rawOffset = url.searchParams.get('offset');
      if (rawOffset !== null && rawOffset !== '') {
        const offset = Math.max(0, parseInt(rawOffset, 10) || 0);
        if (offset > 0) {
          pruneOld(st.offsets, sweepCutoff);
          st.offsets.set(`${routeKey}:${offset}`, t);
          if (st.offsets.size >= 6) { score += 55; reasons.push('offset_sweep'); }
          else if (st.offsets.size >= 4) { score += 25; reasons.push('offset_stepping'); }
        }
      }
    }

    if (policy.trackQueries && url) {
      const q = (url.searchParams.get('q') || '').trim().toLowerCase();
      if (q) {
        pruneOld(st.queries, sweepCutoff);
        st.queries.set(`${routeKey}:${q}`, t);
        if (st.queries.size >= 18) { score += 60; reasons.push('dictionary_sweep'); }
        if (q.length <= 3) {
          pruneOld(st.prefixes, sweepCutoff);
          st.prefixes.set(`${routeKey}:${q}`, t);
          if (st.prefixes.size >= 10) { score += 60; reasons.push('prefix_sweep'); }
          else if (st.prefixes.size >= 6) { score += 30; reasons.push('prefix_probing'); }
        }
      }
    }

    if (policy.trackFilters && url) {
      const sig = FILTER_KEYS.map(k => url.searchParams.get(k) || '').join('|');
      if (sig.replace(/\|/g, '')) {
        pruneOld(st.filters, sweepCutoff);
        st.filters.set(`${routeKey}:${sig}`, t);
        if (st.filters.size >= 14) { score += 55; reasons.push('filter_matrix_sweep'); }
      }
    }

    if (policy.trackIds) {
      const itemId = req.foodId || req.recipeId || req.barcodeCode || req.productId || req.courseId || req.coachId || req.rulesId || req.file || '';
      if (itemId) {
        pruneOld(st.itemIds, sweepCutoff);
        st.itemIds.set(`${routeKey}:${itemId}`, t);
        if (st.itemIds.size >= 18) { score += 55; reasons.push('id_enumeration'); }
        else if (st.itemIds.size >= 12) { score += 25; reasons.push('id_probing'); }
      }
    }

    // Track timing cadence PER ROUTE so parallel React SPA page-boot fetches never trigger false positives.
    let times = st.routeTimes.get(routeKey);
    if (!times) {
      if (st.routeTimes.size >= 24) st.routeTimes.delete(st.routeTimes.keys().next().value);
      times = [];
      st.routeTimes.set(routeKey, times);
    }
    times.push(t);
    if (times.length > 12) times.shift();
    const timing = analyzeTiming(times);
    if (timing.fast) { score += 45; reasons.push('machine_cadence'); }
    if (timing.roboticJitter) { score += 55; reasons.push('robotic_jitter'); }

    if (policy.family) {
      pruneOld(st.families, t - FAMILY_WINDOW_MS);
      st.families.set(policy.family, t);
      if (st.families.size >= 8) { score += 30; reasons.push('cross_dataset_harvest'); }
    }

    return { score: Math.min(100, score), reasons, hardBot };
  }

  function sweep() {
    const cutoff = now() - SWEEP_WINDOW_MS * 2;
    for (const [k, st] of actors) if (st.lastSeen < cutoff) actors.delete(k);
  }

  return { evaluate, sweep, size: () => actors.size };
}
