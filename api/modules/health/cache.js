/* Bounded in-memory read cache for per-user health documents & sorted date keys (D01).
   Enforces max entry count, max total byte weight, and TTL with LRU eviction. */

const DEFAULT_MAX_ENTRIES = 64;
const DEFAULT_MAX_BYTES = 16 * 1024 * 1024; // 16 MiB
const DEFAULT_TTL_MS = 60_000;

export function createHealthCache({
  maxEntries = DEFAULT_MAX_ENTRIES,
  maxBytes = DEFAULT_MAX_BYTES,
  ttlMs = DEFAULT_TTL_MS,
  now = () => Date.now(),
} = {}) {
  const entries = new Map(); // uid -> { doc, sortedDates, bytes, mtimeMs, loadedAt }
  let totalBytes = 0;

  function estimateBytes(doc) {
    try {
      return Buffer.byteLength(JSON.stringify(doc), 'utf8');
    } catch {
      return 4096;
    }
  }

  function remove(uid) {
    const existing = entries.get(uid);
    if (!existing) return;
    totalBytes = Math.max(0, totalBytes - existing.bytes);
    entries.delete(uid);
  }

  function evictIfNeeded(incomingBytes) {
    while (entries.size > 0 && (entries.size >= maxEntries || totalBytes + incomingBytes > maxBytes)) {
      const oldestKey = entries.keys().next().value;
      remove(oldestKey);
    }
  }

  function get(uid, currentMtimeMs = null) {
    const entry = entries.get(uid);
    if (!entry) return null;
    if (now() - entry.loadedAt > ttlMs) {
      remove(uid);
      return null;
    }
    if (currentMtimeMs != null && entry.mtimeMs != null && entry.mtimeMs !== currentMtimeMs) {
      remove(uid);
      return null;
    }
    // Refresh LRU order
    entries.delete(uid);
    entries.set(uid, entry);
    return entry;
  }

  function set(uid, doc, mtimeMs = null) {
    if (!uid || !doc) return null;
    remove(uid);
    const bytes = estimateBytes(doc);
    const sortedDates = Object.keys(doc.dailySummaries || {}).sort();
    const entry = { doc, sortedDates, bytes, mtimeMs, loadedAt: now() };
    if (bytes > maxBytes) return entry; // Too large to cache safely; return uncached view
    evictIfNeeded(bytes);
    entries.set(uid, entry);
    totalBytes += bytes;
    return entry;
  }

  function invalidate(uid) {
    if (uid) remove(uid);
    else {
      entries.clear();
      totalBytes = 0;
    }
  }

  function stats() {
    return { entries: entries.size, totalBytes, maxEntries, maxBytes, ttlMs };
  }

  return { get, set, invalidate, stats };
}
