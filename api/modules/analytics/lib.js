/* Pure PostHog configuration and reverse-proxy URL/header helpers.
   Keeps all validation deterministic and directly unit-testable without I/O. */
import { envValue } from '../../kernel/config.js';

const DEFAULT_POSTHOG_HOST = 'https://us.i.posthog.com';
const SAFE_HTTP_RE = /^https?:\/\/[a-zA-Z0-9.-]+(?::\d+)?(?:\/.*)?$/;
const ALLOWED_EXACT = new Set(['e', 'batch', 'capture', 'engage', 'decide', 'flags', 's', 'i/v0/e']);
const ALLOWED_PREFIXES = ['static/', 'array/', 'config/'];

/** Derive the matching PostHog static-assets host from an ingest host. */
export function deriveAssetsHost(host) {
  if (/^https?:\/\/eu\.i\.posthog\.com$/i.test(host)) return 'https://eu-assets.i.posthog.com';
  if (/^https?:\/\/us\.i\.posthog\.com$/i.test(host)) return 'https://us-assets.i.posthog.com';
  return host;
}

/** Derive the PostHog UI host (used for toolbar/links) from an ingest host. */
export function deriveUiHost(host) {
  return host.replace(/\.i\.posthog\.com$/i, '.posthog.com');
}

/** Read current PostHog configuration from kernel/config.js at call time. */
export function readPostHogConfig() {
  const key = envValue('POSTHOG_KEY', '').trim();
  const rawHost = envValue('POSTHOG_HOST', DEFAULT_POSTHOG_HOST).trim().replace(/\/+$/, '');
  const host = SAFE_HTTP_RE.test(rawHost) ? rawHost : DEFAULT_POSTHOG_HOST;
  const rawAssets = envValue('POSTHOG_ASSETS_HOST', '').trim().replace(/\/+$/, '');
  const assetsHost = rawAssets && SAFE_HTTP_RE.test(rawAssets) ? rawAssets : deriveAssetsHost(host);
  return {
    enabled: Boolean(key),
    key,
    host,
    assetsHost,
    uiHost: deriveUiHost(host),
  };
}

/** Validate a proxied PostHog path and resolve its upstream URL. */
export function resolveUpstreamUrl(rawPath, search, cfg) {
  const cleaned = String(rawPath || '').replace(/^\/+/, '');
  if (!cleaned || cleaned.includes('..') || cleaned.includes('\\') || cleaned.includes('//')) {
    return { ok: false, error: 'invalid analytics path' };
  }
  const normalized = cleaned.replace(/\/+$/, '');
  const isAsset = ALLOWED_PREFIXES.some(prefix => cleaned.startsWith(prefix));
  const isApi = ALLOWED_EXACT.has(normalized);
  if (!isAsset && !isApi) {
    return { ok: false, error: 'unsupported analytics endpoint' };
  }
  const base = isAsset ? cfg.assetsHost : cfg.host;
  const query = typeof search === 'string' && search.startsWith('?') ? search : '';
  return { ok: true, url: `${base}/${cleaned}${query}`, isAsset };
}

/** Whitelist safe request headers to forward upstream — never leak cookies or auth tokens. */
export function pickForwardHeaders(headers = {}) {
  const out = {};
  for (const name of ['content-type', 'content-encoding', 'accept', 'user-agent']) {
    const value = headers[name];
    if (typeof value === 'string' && value.trim()) out[name] = value;
  }
  return out;
}
