/* Semantic & Exact Query Cache for AI Assistant Harness.
 * Normalizes Persian/English queries and stores responses with TTL
 * to provide sub-5ms responses and reduce LLM token costs.
 */

import crypto from 'node:crypto';

// Temporal words that make a response dynamic (never cache these)
const DYNAMIC_TEMPORAL_PATTERNS = [
  /امروز/i,
  /دیروز/i,
  /الان/i,
  /هم‌اکنون/i,
  /هم اکنون/i,
  /ساعت چند/i,
  /چند دقیقه/i,
  /جلسه قبل/i,
  /آخرین/i,
  /دیشب/i,
  /این هفته/i,
  /هفته پیش/i,
  /این ماه/i,
  /ماه قبل/i,
  /اخیر/i,
  /گزارش/i,
  /روند/i,
  /مقایسه/i,
  /درحال حاضر/i,
  /\btoday\b/i,
  /\byesterday\b/i,
  /\bnow\b/i,
  /\bright now\b/i,
  /\bthis week\b/i,
  /\blast week\b/i,
  /\bthis month\b/i,
  /\breport\b/i,
  /\btrend\b/i,
  /\bprogress\b/i
];

// Persian stop words to normalize query
const STOP_WORDS = new Set([
  'لطفا', 'لطفاً', 'میشه', 'میتونی', 'بگو', 'چطوری', 'چطور', 'چیه', 'چیست',
  'برای', 'من', 'در', 'به', 'با', 'از', 'رو', 'را', 'که', 'یک', 'یه', 'های', 'هایپر'
]);

export function normalizeQuery(query) {
  if (!query || typeof query !== 'string') return '';
  let str = query
    .toLowerCase()
    .replace(/[ً-ٰٟ]/g, '') // Arabic diacritics
    .replace(/[؟?.,!،؛;:()[\]{}'"`\-+=_/\\]/g, ' ') // Punctuation
    .replace(/\s+/g, ' ')
    .trim();

  // Strip stop words while preserving meaningful word order
  const tokens = str.split(' ').filter(w => w && !STOP_WORDS.has(w));
  return tokens.join(' ');
}

export function isDynamicQuery(query) {
  if (!query) return false;
  return DYNAMIC_TEMPORAL_PATTERNS.some(p => p.test(query));
}

export function calculateOptimalTtl(query) {
  if (!query) return 12 * 60 * 60 * 1000;
  const q = query.toLowerCase();
  // Static scientific, biochemical, or general anatomy & physiology principles
  if (
    q.includes('کازئین') || q.includes('وی') || q.includes('کراتین') ||
    q.includes('مکمل') || q.includes('گلوتامین') || q.includes('تفاوت') ||
    q.includes('فرق') || q.includes('چیست') || q.includes('بیومکانیک') ||
    q.includes('آناتومی') || q.includes('1rm') || q.includes('فرمول') ||
    q.includes('whey') || q.includes('casein') || q.includes('creatine')
  ) {
    return 30 * 24 * 60 * 60 * 1000; // 30 days long-term cache
  }
  return 12 * 60 * 60 * 1000; // 12 hours
}

export class AssistantQueryCache {
  constructor(options = {}) {
    this.maxSize = options.maxSize || 500;
    this.maxBytes = options.maxBytes || 2 * 1024 * 1024; // 2 MB bounded memory
    this.defaultTtlMs = options.defaultTtlMs || 12 * 60 * 60 * 1000; // 12 hours
    this.cache = new Map();
    this.totalBytes = 0;
    this.hits = 0;
    this.misses = 0;
  }

  _makeKey(query, modelId = 'default', contextSig = '') {
    const norm = normalizeQuery(query);
    const hash = crypto.createHash('sha256').update(`${norm}::${modelId}::${contextSig}`).digest('hex');
    return hash;
  }

  get(query, modelId = 'default', contextSig = '') {
    if (isDynamicQuery(query)) {
      this.misses++;
      return null;
    }

    const key = this._makeKey(query, modelId, contextSig);
    const entry = this.cache.get(key);
    if (!entry) {
      this.misses++;
      return null;
    }

    if (Date.now() > entry.expiresAt) {
      this.totalBytes = Math.max(0, this.totalBytes - (entry.bytes || 0));
      this.cache.delete(key);
      this.misses++;
      return null;
    }

    this.hits++;
    return {
      ...entry.data,
      isCached: true,
      cacheHitAt: new Date().toISOString()
    };
  }

  set(query, data, modelId = 'default', contextSig = '', ttlMs = null) {
    if (isDynamicQuery(query)) return false;
    if (!data || !data.reply) return false;

    const serialized = JSON.stringify(data);
    const bytes = Buffer.byteLength(serialized, 'utf8');
    if (bytes > this.maxBytes) return false;

    const key = this._makeKey(query, modelId, contextSig);
    if (this.cache.has(key)) {
      this.totalBytes = Math.max(0, this.totalBytes - (this.cache.get(key)?.bytes || 0));
      this.cache.delete(key);
    }

    // LRU eviction by count and total byte budget
    while (this.cache.size >= this.maxSize || (this.totalBytes + bytes > this.maxBytes && this.cache.size > 0)) {
      const firstKey = this.cache.keys().next().value;
      if (!firstKey) break;
      this.totalBytes = Math.max(0, this.totalBytes - (this.cache.get(firstKey)?.bytes || 0));
      this.cache.delete(firstKey);
    }

    const ttl = ttlMs || calculateOptimalTtl(query) || this.defaultTtlMs;
    this.cache.set(key, {
      data,
      bytes,
      savedAt: Date.now(),
      expiresAt: Date.now() + ttl
    });
    this.totalBytes += bytes;
    return true;
  }

  clear() {
    this.cache.clear();
    this.totalBytes = 0;
  }

  getStats() {
    const total = this.hits + this.misses;
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      totalBytes: this.totalBytes,
      maxBytes: this.maxBytes,
      hits: this.hits,
      misses: this.misses,
      hitRate: total > 0 ? Math.round((this.hits / total) * 100) : 0
    };
  }
}

export const assistantCache = new AssistantQueryCache();
