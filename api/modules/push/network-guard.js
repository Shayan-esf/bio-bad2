/* SSRF network guard for Web Push endpoints (IPv4/IPv6 private-address blocking + DNS lookup). */
import dns from 'node:dns';
import https from 'node:https';
import net from 'node:net';
import { ipv6Groups } from '../../kernel/addresses.js';
import { envValue } from '../../kernel/config.js';
import { log } from '../../kernel/log.js';

export function createPushNetworkGuard() {
  function parseAllowedPrivateIps(raw) {
    const list = new net.BlockList();
    for (const entry of String(raw || '').split(/[\s,]+/).filter(Boolean)) {
      const [from, to] = entry.split('-');
      const [addr, prefix] = entry.split('/');
      const family = net.isIPv6(addr) || net.isIPv6(from) ? 'ipv6' : 'ipv4';
      try {
        if (to !== undefined) list.addRange(from, to, family);
        else if (prefix !== undefined && /^\d{1,3}$/.test(prefix)) list.addSubnet(addr, +prefix, family);
        else if (net.isIP(entry)) list.addAddress(entry, family);
        else throw new Error('not an address, range or CIDR block');
      } catch {
        log.warn(`ALLOWED_PRIVATE_IPS entry "${entry.slice(0, 60)}" is not a valid address, range or CIDR block — ignored`);
      }
    }
    return list;
  }
  const ALLOWED_PRIVATE_IPS = parseAllowedPrivateIps(envValue('ALLOWED_PRIVATE_IPS'));

  function isAllowedPrivateAddr(v) {
    const family = net.isIPv6(v) ? 'ipv6' : net.isIPv4(v) ? 'ipv4' : null;
    return family !== null && ALLOWED_PRIVATE_IPS.check(v.replace(/%.*$/, ''), family);
  }

  function isPrivateAddr(ip) {
    const v = String(ip).toLowerCase();
    if (isAllowedPrivateAddr(v)) return false;
    const m4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(v);
    if (m4) {
      const a = +m4[1], b = +m4[2];
      if (a === 0 || a === 10 || a === 127) return true;            // this-network, private, loopback
      if (a === 169 && b === 254) return true;                      // link-local (cloud metadata)
      if (a === 172 && b >= 16 && b <= 31) return true;             // private
      if (a === 192 && b === 168) return true;                      // private
      if (a === 192 && b === 0) return true;                        // 192.0.0.0/24, 192.0.2.0/24
      if (a === 100 && b >= 64 && b <= 127) return true;            // CGNAT
      if (a >= 224) return true;                                    // multicast + reserved
      return false;
    }
    // IPv6 is judged on its eight groups, never on the text: the same address arrives as
    // `::ffff:127.0.0.1` from dns.lookup, as `::ffff:7f00:1` from new URL, and in whatever
    // spelling a caller chose, and a rule keyed to one spelling misses the others.
    const g = ipv6Groups(v);
    if (!g) return false;
    if (g.slice(0, 5).every(x => x === 0) && g[5] === 0xffff) {     // IPv4-mapped IPv6
      return isPrivateAddr(`${g[6] >> 8}.${g[6] & 255}.${g[7] >> 8}.${g[7] & 255}`);
    }
    if (g.slice(0, 7).every(x => x === 0) && g[7] <= 1) return true; // unspecified, loopback
    if ((g[0] & 0xffc0) === 0xfe80) return true;                    // link-local fe80::/10
    if ((g[0] & 0xfe00) === 0xfc00) return true;                    // unique local fc00::/7
    return false;
  }

  // Same shape as dns.lookup, so https.Agent can use it directly.
  function guardedLookup(hostname, options, cb) {
    dns.lookup(hostname, options, (err, address, family) => {
      if (err) return cb(err);
      const list = Array.isArray(address) ? address : [{ address, family }];
      if (list.some(a => isPrivateAddr(a.address))) {
        return cb(Object.assign(new Error('refusing to connect to a private address: ' + hostname), { code: 'EPUSHBLOCKED' }));
      }
      cb(null, address, family);
    });
  }
  const PUSH_AGENT = new https.Agent({ lookup: guardedLookup, keepAlive: false });

  // Cheap pre-check so a bad endpoint is refused at subscribe time with a useful message, rather
  // than silently never delivering. For a hostname PUSH_AGENT is what actually enforces the address
  // rule; for a literal address this is the check, which is why sendPush runs it again.
  function pushEndpointError(raw) {
    let u;
    try { u = new URL(String(raw || '')); } catch { return 'endpoint is not a valid URL'; }
    if (u.protocol !== 'https:') return 'endpoint must be an https:// URL';
    if (u.username || u.password) return 'endpoint must not carry credentials';
    // A literal address is judged right here — and only here: Node hands a literal straight to
    // connect() without consulting the Agent's lookup. Hostnames are left to PUSH_AGENT, which is
    // the check that has to hold against rebinding.
    const host = u.hostname.replace(/^\[|\]$/g, '');
    if (/^[0-9.]+$/.test(host) || host.includes(':')) {
      if (isPrivateAddr(host)) return 'endpoint must not point at a private address';
    }
    return null;
  }
  return { PUSH_AGENT, pushEndpointError, isPrivateAddr };
}
