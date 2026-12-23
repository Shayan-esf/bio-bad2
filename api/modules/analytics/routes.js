/* PostHog reverse-proxy routes: forwards browser/Capacitor analytics traffic through our own
   origin so Iranian networks and ad-blockers do not drop product telemetry. */
import { fetchWithDeadline, HttpError } from '../../kernel/http.js';
import { log } from '../../kernel/log.js';
import { readPostHogConfig, resolveUpstreamUrl, pickForwardHeaders } from './lib.js';

const MAX_ANALYTICS_BODY = 2 * 1024 * 1024;
const UPSTREAM_TIMEOUT_MS = 15000;

function readRawBody(req, maxLimit) {
  return new Promise((resolve, reject) => {
    let size = 0;
    let over = false;
    const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (over) {
        if (size > 2 * maxLimit) req.destroy();
        return;
      }
      if (size > maxLimit) {
        over = true;
        chunks.length = 0;
        reject(new HttpError(413, 'analytics payload too large'));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!over) resolve(chunks.length ? Buffer.concat(chunks) : undefined);
    });
    req.on('error', err => reject(Object.assign(err, { clientGone: true })));
  });
}

async function forwardAnalytics(req, res, json, method) {
  const cfg = readPostHogConfig();
  if (!cfg.enabled) return json(res, 404, { error: 'analytics not configured' });

  const parsed = new URL(req.url, 'http://x');
  const target = resolveUpstreamUrl(req.analyticsPath, parsed.search, cfg);
  if (!target.ok) return json(res, 400, { error: target.error });

  const body = method === 'POST' ? await readRawBody(req, MAX_ANALYTICS_BODY) : undefined;
  const headers = pickForwardHeaders(req.headers);

  let upstream;
  try {
    upstream = await fetchWithDeadline(
      target.url,
      { method, headers, body, redirect: 'follow' },
      UPSTREAM_TIMEOUT_MS,
    );
  } catch (err) {
    log.warn('analytics proxy upstream failed:', err?.message || err);
    return json(res, 502, { error: 'analytics upstream unavailable' });
  }

  const buf = Buffer.from(await upstream.arrayBuffer());
  const outHeaders = {
    'Content-Type': upstream.headers.get('content-type') || 'application/octet-stream',
    'Cache-Control': target.isAsset
      ? (upstream.headers.get('cache-control') || 'public, max-age=3600')
      : 'no-store',
  };
  res.writeHead(upstream.status, outHeaders);
  res.end(buf);
}

export function analyticsRoutes({ json }) {
  return {
    'GET /api/analytics/{path}': async (req, res) => forwardAnalytics(req, res, json, 'GET'),
    'POST /api/analytics/{path}': async (req, res) => forwardAnalytics(req, res, json, 'POST'),
  };
}
