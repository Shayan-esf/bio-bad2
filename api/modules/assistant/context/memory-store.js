/* Persistent per-user assistant memory backed by api/store/document.js.
 * Stores durable preferences and constraints (injuries, equipment, session length,
 * dietary notes, preferred coaching style) across conversations.
 */

import { dataDir } from '../../../kernel/config.js';
import { createDocumentStore } from '../../../store/document.js';

const MAX_LIST = 10;
const MAX_FACTS = 12;
const MAX_TEXT = 160;

const ALLOWED_ENV = new Set(['home', 'gym', 'hybrid']);
const ALLOWED_STYLE = new Set(['concise', 'detailed', 'step_by_step']);

function cleanStringList(input, limit = MAX_LIST) {
  if (!Array.isArray(input)) return [];
  const seen = new Set();
  const out = [];
  for (const item of input) {
    const val = String(item || '').trim().slice(0, 64);
    if (!val) continue;
    const key = val.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(val);
    if (out.length >= limit) break;
  }
  return out;
}

export function normalizeMemory(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const trainingEnv = ALLOWED_ENV.has(src.trainingEnv) ? src.trainingEnv : null;
  const preferredStyle = ALLOWED_STYLE.has(src.preferredStyle) ? src.preferredStyle : null;
  const parsedMinutes = Number(src.sessionMinutes);
  const sessionMinutes = Number.isFinite(parsedMinutes) && parsedMinutes >= 10 && parsedMinutes <= 240
    ? Math.round(parsedMinutes)
    : null;

  return {
    injuries: cleanStringList(src.injuries),
    equipment: cleanStringList(src.equipment),
    trainingEnv,
    sessionMinutes,
    dietaryNotes: cleanStringList(src.dietaryNotes),
    preferredStyle,
    goalsNote: src.goalsNote ? String(src.goalsNote).trim().slice(0, MAX_TEXT) : null,
    customFacts: cleanStringList(src.customFacts, MAX_FACTS),
    updatedAt: typeof src.updatedAt === 'string' ? src.updatedAt : null
  };
}

const memoryStore = createDocumentStore({
  dataDir: dataDir(),
  prefix: 'assistant-memory',
  tag: 'assistant-memory',
  shape: normalizeMemory
});

export function loadUserMemory(uid) {
  if (!uid) return normalizeMemory({});
  return normalizeMemory(memoryStore.load(uid));
}

export function saveUserMemory(uid, patch = {}) {
  if (!uid) return normalizeMemory({});
  const current = loadUserMemory(uid);
  const next = normalizeMemory({
    ...current,
    ...(patch && typeof patch === 'object' ? patch : {}),
    injuries: patch.injuries !== undefined ? patch.injuries : current.injuries,
    equipment: patch.equipment !== undefined ? patch.equipment : current.equipment,
    dietaryNotes: patch.dietaryNotes !== undefined ? patch.dietaryNotes : current.dietaryNotes,
    customFacts: patch.customFacts !== undefined ? patch.customFacts : current.customFacts,
    updatedAt: new Date().toISOString()
  });
  memoryStore.save(uid, next);
  return next;
}

export function clearUserMemory(uid) {
  if (!uid) return normalizeMemory({});
  const empty = normalizeMemory({ updatedAt: new Date().toISOString() });
  memoryStore.save(uid, empty);
  return empty;
}

/**
 * Extracts lightweight durable preference cues from a user message.
 * Only adds explicit statements (environment, equipment, session time, dietary cues).
 */
export function extractDurableMemoryPatch(message) {
  const text = String(message || '')
    .replace(/[۰-۹٠-٩]/g, d => String('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩'.indexOf(d) % 10))
    .replace(/\u200C/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length < 8) return null;
  const patch = {};

  if (/(?:تو خونه|در خانه|تمرین در منزل|home workout)/i.test(text)) patch.trainingEnv = 'home';
  else if (/(?:تو باشگاه|در باشگاه|اتاق وزنه|at the gym)/i.test(text)) patch.trainingEnv = 'gym';

  const equipment = [];
  if (/(?:فقط دمبل|دمبل دارم|dumbbell)/i.test(text)) equipment.push('dumbbell');
  if (/(?:کش مقاومتی|کش ورزشی|resistance band)/i.test(text)) equipment.push('resistance_band');
  if (/(?:هالتر دارم|barbell)/i.test(text)) equipment.push('barbell');
  if (equipment.length) patch.equipment = equipment;

  const minMatch = text.match(/(\d{2,3})\s*(?:دقیقه|min)/i);
  if (minMatch) {
    const mins = Number(minMatch[1]);
    if (mins >= 15 && mins <= 180) patch.sessionMinutes = mins;
  }

  if (/(?:گیاهخوار|وگان|vegetarian|vegan)/i.test(text)) patch.dietaryNotes = ['vegetarian'];
  if (/(?:مرحله ?ای بگو|گام ?به ?گام|step by step)/i.test(text)) patch.preferredStyle = 'step_by_step';
  else if (/(?:خلاصه بگو|کوتاه بگو|concise)/i.test(text)) patch.preferredStyle = 'concise';

  return Object.keys(patch).length > 0 ? patch : null;
}

export function formatMemoryBlock(memory) {
  const m = normalizeMemory(memory);
  const lines = [];
  if (m.trainingEnv) {
    const envFa = { home: 'خانه', gym: 'باشگاه', hybrid: 'ترکیبی (خانه و باشگاه)' };
    lines.push(`محیط تمرین ترجیحی: ${envFa[m.trainingEnv] || m.trainingEnv}`);
  }
  if (m.equipment.length) lines.push(`تجهیزات در دسترس: ${m.equipment.join('، ')}`);
  if (m.sessionMinutes) lines.push(`زمان معمول هر جلسه: ${m.sessionMinutes} دقیقه`);
  if (m.dietaryNotes.length) lines.push(`ملاحظات غذایی: ${m.dietaryNotes.join('، ')}`);
  if (m.preferredStyle) {
    const styleFa = { concise: 'مختصر', detailed: 'تحلیلی و کامل', step_by_step: 'مرحله‌به‌مرحله' };
    lines.push(`سبک پاسخ ترجیحی: ${styleFa[m.preferredStyle] || m.preferredStyle}`);
  }
  if (m.goalsNote) lines.push(`یادداشت هدف: ${m.goalsNote}`);
  if (m.injuries.length) lines.push(`محدودیت‌های مفصلی ثبت‌شده در حافظه: ${m.injuries.join('، ')}`);
  if (m.customFacts.length) lines.push(`نکات ماندگار: ${m.customFacts.join(' | ')}`);

  if (!lines.length) return '';
  return `[حافظه ماندگار ترجیحات کاربر${m.updatedAt ? ` · به‌روزرسانی ${m.updatedAt.slice(0, 10)}` : ''}]:\n• ${lines.join('\n• ')}`;
}
