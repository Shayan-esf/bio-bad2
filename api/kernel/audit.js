/* The audit log: one JSON object per line in ./data/audit.log, appended and never rewritten in
 * place. It deliberately does not live in db.json: that file is rewritten whole on every save,
 * and the login/register handshakes are unauthenticated and unthrottled by design (see
 * SECURITY.md; only the optional password routes are throttled), so an audit trail in there
 * would turn one bogus request into a full db.json rewrite. A line torn by a crash costs one
 * event and is dropped on read.
 *
 * On by default. It records strictly less than the instance already holds — every account is in
 * db.json and every workout is in state-<uid>.json, both readable by any admin — and a security
 * feature that ships switched off protects nobody. IP addresses are the exception: off unless you
 * ask for them, because they are the one field here that says where somebody physically is.
 */
import fs from 'node:fs'
import path from 'node:path'
import { createWindow } from '../rate-limit.js'
import { envValue, envNumber } from './config.js'
import { log } from './log.js'

export function createAudit({ dataDir, atomicWrite, limitAddress }) {
  const AUDIT_ON = !/^(0|false|no|off)$/i.test(envValue('AUDIT_LOG'))
  const AUDIT_MAX = Math.max(0, envNumber('AUDIT_MAX', 5000) || 0)     // 0 = no count cap
  const AUDIT_DAYS = Math.max(0, envNumber('AUDIT_DAYS', 90) || 0)     // 0 = no age cap
  const AUDIT_IP = /^full$/i.test(envValue('AUDIT_IP')) ? 'full'
    : /^(1|true|yes|on|net)$/i.test(envValue('AUDIT_IP')) ? 'net' : 'off'
  const auditFile = path.join(dataDir, 'audit.log')
  let auditSeq = 0      // never reset, not even by a clear — a wiped log leaves a visible id gap
  let auditCount = 0

  // Which header holds the caller depends on what is in front of the API. CF-Connecting-IP comes
  // first because a Cloudflare tunnel does NOT forward the client in X-Forwarded-For — that header
  // then only carries the tunnel's own container, which looks like a valid answer and isn't. After
  // that, the first entry of X-Forwarded-For is the client and everything behind it is our own hops.
  // All three are only as trustworthy as the proxy in front: it has to overwrite them rather than
  // pass a client-supplied one through. In 'net' mode only the network survives — enough to tell
  // one source from another, not enough to point at a person.
  function clientIp(req) {
    if (AUDIT_IP === 'off') return null
    const raw = String(req.headers['cf-connecting-ip'] || '').trim()
      || String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()
      || String(req.headers['x-real-ip'] || '').trim()
      // Nothing in front at all: the socket peer is the client, and it cannot be forged. Behind
      // the bundled web container a header always wins before this is reached.
      || String(req.socket?.remoteAddress || '').replace(/^::ffff:/, '').trim()
    const ip = raw.replace(/^\[|\]$/g, '').slice(0, 45)
    if (!/^[0-9a-fA-F:.]{3,45}$/.test(ip)) return null    // never store a header verbatim
    if (AUDIT_IP === 'full') return ip
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) return ip.replace(/\.\d{1,3}$/, '.0/24')
    const g = ip.split(':').filter(Boolean).slice(0, 3).join(':')
    return g ? g + '::/48' : null
  }

  function auditLines() {
    let text
    try { text = fs.readFileSync(auditFile, 'utf8') } catch { return [] }
    const rows = []
    for (const line of text.split('\n')) {
      if (!line) continue
      try { const r = JSON.parse(line); if (r && r.id && r.ev) rows.push(r) } catch { /* torn line */ }
    }
    return rows
  }
  // Retention is a cap, not an archive: age first, then the newest AUDIT_MAX of what's left.
  function auditKeep(rows) {
    let out = rows
    if (AUDIT_DAYS) { const cut = Date.now() - AUDIT_DAYS * 86400000; out = out.filter(r => r.ts >= cut) }
    if (AUDIT_MAX && out.length > AUDIT_MAX) out = out.slice(out.length - AUDIT_MAX)
    return out
  }
  function compactAudit() {
    const rows = auditLines()
    for (const r of rows) if (+r.id > auditSeq) auditSeq = +r.id
    const keep = auditKeep(rows)
    auditCount = keep.length
    if (keep.length === rows.length) return
    try { atomicWrite(auditFile, keep.map(r => JSON.stringify(r)).join('\n') + (keep.length ? '\n' : '')) }
    catch (e) { log.error('audit compact failed', e.message) }
  }

  // Never throws: a log that can't be written must not break signing in.
  function audit(req, ev, f = {}) {
    if (!AUDIT_ON) return
    const rec = { id: ++auditSeq, ts: Date.now(), ev, ok: f.ok !== false }
    if (f.user) { rec.uid = f.user.id; rec.name = String(f.user.name || '').slice(0, 40) }
    else {
      if (f.uid) rec.uid = f.uid
      if (f.name) rec.name = String(f.name).slice(0, 40)
    }
    if (f.target) { rec.tgt = f.target.id; rec.tname = String(f.target.name || '').slice(0, 40) }
    if (f.msg) rec.msg = String(f.msg).slice(0, 120)
    // What a failed proof of ownership was guarding (proveOwner): 'email', 'passkey-add', …
    if (f.act) rec.act = String(f.act).slice(0, 40)
    const ip = clientIp(req)
    if (ip) rec.ip = ip
    try { fs.appendFileSync(auditFile, JSON.stringify(rec) + '\n') }
    catch (e) { log.error('audit write failed', e.message); return }
    // Amortized: a 5000-event cap rewrites the file once per ~1250 events.
    if (AUDIT_MAX && ++auditCount > AUDIT_MAX * 1.25) compactAudit()
  }
  if (AUDIT_ON) {
    compactAudit()                                // prune on boot, seed auditSeq/auditCount
    setInterval(compactAudit, 3600000).unref()    // honour AUDIT_DAYS on an idle instance too
  }

  // A failure on a route anyone can call without a session (passkey sign-in and sign-up, pairing)
  // is audited like any other, but only the first few per address and event a minute, and only so
  // many from everybody together. The log keeps the newest AUDIT_MAX rows, so without this a few
  // thousand junk requests (no Origin needed: these routes are CSRF-exempt) pushed every sign-in,
  // admin action and deletion out of it in seconds. Nobody is refused anything here: what is
  // dropped is a row that says the same thing as the ten before it.
  const FAIL_AUDIT = createWindow({ max: 10, windowMs: 60000 })
  const FAIL_AUDIT_ALL = createWindow({ max: 120, windowMs: 60000 })
  setInterval(() => { FAIL_AUDIT.sweep(); FAIL_AUDIT_ALL.sweep() }, 60000).unref()
  function auditFail(req, ev, f) {
    if (FAIL_AUDIT.take(ev + '|' + limitAddress(req)) || FAIL_AUDIT_ALL.take(ev)) return
    audit(req, ev, f)
  }

  // Deleting the log is itself logged, and the sequence is not reset — so a clear always leaves a
  // visible gap in the ids and can't be used to quietly erase a trace.
  function clear() {
    try { fs.unlinkSync(auditFile) } catch { /* nothing logged yet */ }
    auditCount = 0
  }

  // What GET /api/admin/audit reports beside the rows: whether the log is on, how far IPs are
  // reduced (or dropped), and what retention will keep.
  function info() {
    return { enabled: AUDIT_ON, ip_mode: AUDIT_IP, retention: { max: AUDIT_MAX, days: AUDIT_DAYS } }
  }

  return { audit, auditFail, auditLines, auditKeep, auditFile, clear, info }
}
