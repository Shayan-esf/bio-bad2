// Pure model for the personal 1RM target list: the catalogue of lifts offered to the
// user, plus the conversion between the store shape (`goals.performance.target1RM`)
// and the editor's keyed map. No React, no DOM — safe for Node tests.

export const STRENGTH_1RM_DEFAULTS = [
  { key: 'bench_press', labelFa: 'پرس سینه هالتر', icon: 'dumbbell', exerciseId: '0025' },
  { key: 'squat', labelFa: 'اسکوات پا', icon: 'figureStrength', exerciseId: '0043' },
  { key: 'deadlift', labelFa: 'ددلیفت هالتر', icon: 'bolt', exerciseId: '0032' },
  { key: 'overhead_press', labelFa: 'پرس سرشانه', icon: 'shield', exerciseId: '0041' },
]

// Offered as one-tap chips in the "add lift" form. Anything already in the list is
// filtered out before rendering, so this may overlap with the defaults above.
export const POPULAR_1RM_EXERCISES = [
  ...STRENGTH_1RM_DEFAULTS,
  { key: 'barbell_row', labelFa: 'زیربغل هالتر خم', icon: 'dumbbell', exerciseId: '0027' },
  { key: 'pull_up', labelFa: 'بارفیکس', icon: 'figureStrength', exerciseId: '0039' },
  { key: 'hip_thrust', labelFa: 'هیپ تراست', icon: 'bolt', exerciseId: '0048' },
  { key: 'leg_press', labelFa: 'پرس پا ماشین', icon: 'figureStrength', exerciseId: '0045' },
  { key: 'bicep_curl', labelFa: 'جلو بازو هالتر', icon: 'dumbbell', exerciseId: '0035' },
  { key: 'dips', labelFa: 'دیپ پارالل', icon: 'shield', exerciseId: '0038' },
]

const DEFAULT_ICON = 'dumbbell'
const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩'

/** Persian/Arabic digits, the Arabic decimal separator and thousands commas → plain input. */
export function normalizeDigits(value) {
  return String(value ?? '')
    .replace(/[۰-۹]/g, d => String(FA_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, d => String(AR_DIGITS.indexOf(d)))
    .replace(/٫/g, '.')
    .replace(/[,،\s]/g, '')
}

/** A persisted target: a positive number rounded to 0.1 kg, otherwise null. */
export function parseTargetKg(value) {
  if (value === '' || value == null) return null
  const n = Number.parseFloat(normalizeDigits(value))
  if (!Number.isFinite(n) || n <= 0) return null
  return Math.round(n * 10) / 10
}

function toEntries(raw) {
  if (Array.isArray(raw)) {
    return raw.map((item, i) => [item?.key || item?.id || `lift_${i + 1}`, item])
  }
  if (raw && typeof raw === 'object') return Object.entries(raw)
  return []
}

/**
 * Store shape → editor map. Keeps every entry the user saved (including custom
 * lifts), drops junk, and never invents a lift the user removed.
 */
export function to1RMTargetsPayload(raw) {
  const out = {}
  toEntries(raw).forEach(([key, info]) => {
    if (!info || typeof info !== 'object' || !key) return
    const labelFa = String(info.labelFa || info.label || '').trim()
    if (!labelFa) return
    out[key] = {
      labelFa,
      targetKg: parseTargetKg(info.targetKg ?? info.target ?? info.kg),
      icon: info.icon || DEFAULT_ICON,
      exerciseId: info.exerciseId || null,
    }
  })
  return out
}

/** The four main lifts, keeping any value the user already typed for them. */
export function restore1RMDefaults(existing = {}) {
  const out = {}
  STRENGTH_1RM_DEFAULTS.forEach(({ key, ...meta }) => {
    out[key] = { ...meta, targetKg: parseTargetKg(existing?.[key]?.targetKg) }
  })
  return out
}

/**
 * Prefill for the editor. An empty/missing store falls back to the four main lifts;
 * a saved list (even one the user emptied on purpose) is respected as-is.
 */
export function normalize1RMTargets(raw) {
  const saved = to1RMTargetsPayload(raw)
  return Object.keys(saved).length > 0 ? saved : restore1RMDefaults()
}

/** Same keys the editor uses, ignoring the defaults — handy for "has the list changed?". */
export function isDefault1RMList(targets) {
  const keys = Object.keys(targets || {})
  if (keys.length !== STRENGTH_1RM_DEFAULTS.length) return false
  return STRENGTH_1RM_DEFAULTS.every(d => keys.includes(d.key))
}
