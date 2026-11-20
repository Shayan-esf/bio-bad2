/* sales.jsonl: the money events, appended and never rewritten.
 *
 * A sale is a fact about a moment — who paid what, to which coach, under which package — and the
 * collections it is derived from keep changing after it (a coach renamed, a request deleted, a
 * price edited). So the row keeps its own copy of every name and amount, and the file only ever
 * grows: a report for last Norooz still reads the same after this month's price change.
 *
 * The id set is held in memory so a replayed approval is a dictionary lookup, not a file scan.
 */
import fs from 'node:fs'
import path from 'node:path'
import { atomicWrite } from '../durable.js'
import { log } from '../kernel/log.js'

export function createSalesStore({ dataDir, keep = 20000 }) {
  const file = path.join(dataDir, 'sales.jsonl')
  let rows = null
  let keys = null
  let writes = 0

  function parse(text) {
    const out = []
    for (const line of text.split('\n')) {
      if (!line.trim()) continue
      try {
        const row = JSON.parse(line)
        if (row && row.key && row.at) out.push(row)
      } catch { /* a line torn by a power loss: the events around it are still readable */ }
    }
    return out
  }

  function load() {
    if (rows) return rows
    let text = ''
    try { text = fs.readFileSync(file, 'utf8') }
    catch (e) { if (e.code !== 'ENOENT') log.error('sales.jsonl cannot be read:', e.message) }
    rows = parse(text)
    keys = new Set(rows.map(r => r.key))
    return rows
  }

  /** False when this event is already recorded — the caller must treat that as success, not error. */
  function append(sale) {
    load()
    if (!sale?.key || keys.has(sale.key)) return false
    try { fs.appendFileSync(file, JSON.stringify(sale) + '\n') }
    catch (e) { log.error('sales.jsonl append failed:', e.message); return false }
    rows.push(sale)
    keys.add(sale.key)
    // Amortised, the same way the audit log does it: one rewrite per quarter of the cap, so an
    // instance that keeps every sale for years does not carry an unbounded file.
    if (keep > 0 && ++writes > keep * 0.25 && rows.length > keep) {
      const kept = rows.slice(rows.length - keep)
      try {
        atomicWrite(file, kept.map(r => JSON.stringify(r)).join('\n') + '\n', 0o600)
        rows = kept
        keys = new Set(rows.map(r => r.key))
      } catch (e) { log.error('sales.jsonl prune failed:', e.message) }
      writes = 0
    }
    return true
  }

  function replaceKey(key, patch) {
    load()
    const row = rows.find(r => r.key === key)
    if (!row) return null
    Object.assign(row, patch)
    try { atomicWrite(file, rows.map(r => JSON.stringify(r)).join('\n') + '\n', 0o600) }
    catch (e) { log.error('sales.jsonl rewrite failed:', e.message); return null }
    return row
  }

  return { file, load, append, replaceKey, has: key => (load(), keys.has(key)) }
}