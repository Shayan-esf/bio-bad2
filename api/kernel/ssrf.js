/* Outbound URL SSRF guard for admin-configured endpoints (AI providers, tests).
   Blocks non-HTTPS schemes, embedded credentials, and private/loopback/link-local/metadata IPs
   (unless explicitly listed in ALLOWED_PRIVATE_IPS). */
import dns from 'node:dns/promises';
import net from 'node:net';
import { ipv6Groups } from './addresses.js';
import { envValue } from './config.js';

function parseAllowedIps(raw) {
  const list = new net.BlockList();
  for (const entry of String(raw || '').split(/[\s,]+/).filter(Boolean)) {
    const [from, to] = entry.split('-');
    const [addr, prefix] = entry.split('/');
    const family = net.isIPv6(addr) || net.isIPv6(from) ? 'ipv6' : 'ipv4';
    try {
      if (to !== undefined) list.addRange(from, to, family);
      else if (prefix !== undefined && /^\d{1,3}$/.test(prefix)) list.addSubnet(addr, +prefix, family);
      else if (net.isIP(entry)) list.addAddress(entry, family);
    } catch { /* ignore invalid allowlist entry */ }
  }
  return list;
}

export function isPrivateIp(ip, allowed = parseAllowedIps(envValue('ALLOWED_PRIVATE_IPS'))) {
  const v = String(ip || '').toLowerCase().replace(/%.*$/, '');
  const family = net.isIPv6(v) ? 'ipv6' : net.isIPv4(v) ? 'ipv4' : null;
  if (family && allowed.check(v, family)) return false;
  const m4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(v);
  if (m4) {
    const a = +m4[1], b = +m4[2];
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && (b === 168 || b === 0)) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    return a >= 224;
  }
  const g = ipv6Groups(v);
  if (!g) return false;
  if (g.slice(0, 5).every(x => x === 0) && g[5] === 0xffff) {
    return isPrivateIp(`${g[6] >> 8}.${g[6] & 255}.${g[7] >> 8}.${g[7] & 255}`, allowed);
  }
  if (g.slice(0, 7).every(x => x === 0) && g[7] <= 1) return true;
  if ((g[0] & 0xffc0) === 0xfe80) return true;
  return (g[0] & 0xfe00) === 0xfc00;
}

/** Validate that an admin-supplied outbound URL is HTTPS and resolves only to public IPs. */
export async function assertSafeOutboundUrl(rawUrl, { lookup = dns.lookup } = {}) {
  let u;
  try { u = new URL(String(rawUrl || '')); }
  catch { throw Object.assign(new Error('آدرس سرور نامعتبر است'), { code: 'SSRF_INVALID_URL' }); }
  if (u.protocol !== 'https:') {
    throw Object.assign(new Error('فقط آدرس‌های امن HTTPS مجاز هستند'), { code: 'SSRF_PROTOCOL' });
  }
  if (u.username || u.password) {
    throw Object.assign(new Error('آدرس سرور نباید شامل نام کاربری یا رمز عبور باشد'), { code: 'SSRF_CREDENTIALS' });
  }
  const allowed = parseAllowedIps(envValue('ALLOWED_PRIVATE_IPS'));
  const host = u.hostname.replace(/^\[|\]$/g, '');
  if (/^[0-9.]+$/.test(host) || host.includes(':')) {
    if (isPrivateIp(host, allowed)) {
      throw Object.assign(new Error('اتصال به آدرس‌های داخلی یا خصوصی مسدود است'), { code: 'SSRF_PRIVATE_IP' });
    }
    return u.href;
  }
  const records = await lookup(host, { all: true });
  const list = Array.isArray(records) ? records : [records];
  if (!list.length || list.some(r => isPrivateIp(r.address, allowed))) {
    throw Object.assign(new Error('اتصال به آدرس‌های داخلی یا خصوصی مسدود است'), { code: 'SSRF_PRIVATE_IP' });
  }
  return u.href;
}
