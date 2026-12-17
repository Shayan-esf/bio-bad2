/* Rate budgets, progressive lockouts, /24 subnet proxy-rotation tracking,
 * honeypot bans, and forensic trace tags for the anti-crawl guard.
 */
import crypto from 'node:crypto';
import net from 'node:net';
import { createBackoff, createWindow } from '../rate-limit.js';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const SUBNET_WINDOW_MS = 15 * MINUTE;

export function subnetOf(ip) {
  const raw = String(ip || '').replace(/^::ffff:/i, '').trim();
  if (net.isIPv4(raw)) {
    const parts = raw.split('.');
    return `${parts[0]}.${parts[1]}.${parts[2]}.0/24`;
  }
  if (net.isIPv6(raw)) {
    const groups = raw.split(':').slice(0, 3).join(':');
    return `${groups}::/48`;
  }
  return 'unknown';
}

export function createCrawlBudgets({ secret, now = Date.now } = {}) {
  const traceKey = Buffer.isBuffer(secret) ? secret : Buffer.from(String(secret || 'trace-dev'));
  const lockouts = createBackoff({
    free: 2, baseMs: 2 * MINUTE, maxMs: 60 * MINUTE, forgetMs: 12 * HOUR, maxKeys: 10_000, now,
  });
  const honeypotBans = new Map();
  const windows = new Map();
  const challengeBurst = createWindow({ max: 20, windowMs: MINUTE, maxKeys: 5000, now });
  const subnetActors = new Map(); // subnet -> Map<ip, ts>
  const subnetStrikes = new Map(); // subnet -> { count, last }

  function getWindow(name, max, windowMs) {
    let w = windows.get(name);
    if (!w) {
      w = createWindow({ max, windowMs, maxKeys: 10_000, now });
      windows.set(name, w);
    }
    return w;
  }

  function checkBudget(scope, policy) {
    return (
      getWindow(`b:${policy.family}:${policy.burstMax}`, policy.burstMax, policy.burstWindowMs).take(scope) ||
      getWindow(`h:${policy.family}:${policy.hourlyMax}`, policy.hourlyMax, policy.hourlyWindowMs).take(scope) ||
      getWindow(`d:${policy.family}:${policy.dailyMax}`, policy.dailyMax, policy.dailyWindowMs).take(scope) ||
      0
    );
  }

  function trackSubnet(ip) {
    const sub = subnetOf(ip);
    if (sub === 'unknown') return { subnet: sub, rotating: false, distinctIps: 1 };
    const t = now();
    let ips = subnetActors.get(sub);
    if (!ips) {
      if (subnetActors.size >= 4000) {
        const oldest = subnetActors.keys().next().value;
        if (oldest !== undefined) subnetActors.delete(oldest);
      }
      ips = new Map();
      subnetActors.set(sub, ips);
    }
    for (const [k, ts] of ips) if (t - ts > SUBNET_WINDOW_MS) ips.delete(k);
    ips.set(ip, t);
    const st = subnetStrikes.get(sub);
    const strikes = st && t - st.last <= SUBNET_WINDOW_MS ? st.count : 0;
    const rotating = ips.size >= 5 || strikes >= 4;
    return { subnet: sub, rotating, distinctIps: ips.size, strikes };
  }

  function banHoneypot(ip) {
    if (honeypotBans.size >= 5000) {
      const oldest = honeypotBans.keys().next().value;
      if (oldest !== undefined) honeypotBans.delete(oldest);
    }
    honeypotBans.set(ip, now() + HOUR);
  }

  function activeBanSec(ip, uid) {
    const hpUntil = honeypotBans.get(ip) || 0;
    if (hpUntil > now()) return Math.ceil((hpUntil - now()) / 1000);
    if (hpUntil) honeypotBans.delete(ip);
    const ipLock = lockouts.retryAfter(`ip:${ip}`);
    const userLock = uid ? lockouts.retryAfter(`u:${uid}`) : 0;
    return Math.max(ipLock, userLock);
  }

  function strike(ip, uid) {
    const sub = subnetOf(ip);
    if (sub !== 'unknown') {
      const t = now();
      const prev = subnetStrikes.get(sub);
      const count = prev && t - prev.last <= SUBNET_WINDOW_MS ? prev.count + 1 : 1;
      subnetStrikes.set(sub, { count, last: t });
    }
    const lockIp = lockouts.fail(`ip:${ip}`);
    const lockUser = uid ? lockouts.fail(`u:${uid}`) : 0;
    return Math.max(lockIp, lockUser);
  }

  function makeTraceTag(actorKey) {
    const day = Math.floor(now() / (24 * HOUR));
    return crypto.createHmac('sha256', traceKey).update(`${actorKey}:${day}`).digest('base64url').slice(0, 14);
  }

  function sweep() {
    lockouts.sweep();
    challengeBurst.sweep();
    for (const w of windows.values()) w.sweep();
    const t = now();
    for (const [ip, until] of honeypotBans) if (until <= t) honeypotBans.delete(ip);
    for (const [sub, st] of subnetStrikes) if (t - st.last > SUBNET_WINDOW_MS) subnetStrikes.delete(sub);
    for (const [sub, ips] of subnetActors) {
      for (const [ip, ts] of ips) if (t - ts > SUBNET_WINDOW_MS) ips.delete(ip);
      if (ips.size === 0) subnetActors.delete(sub);
    }
  }

  return {
    checkBudget, trackSubnet, banHoneypot, activeBanSec, strike, challengeBurst, makeTraceTag, sweep,
    counts: () => ({ honeypotBans: honeypotBans.size, trackedSubnets: subnetActors.size }),
  };
}
