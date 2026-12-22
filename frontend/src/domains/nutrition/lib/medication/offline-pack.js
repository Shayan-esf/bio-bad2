/* On-device IndexedDB Offline Medication Safety Engine (DDInter 8-category + Drug Allergies).
 * Designed for Capacitor APK / iOS opt-in download so drug safety checks run in < 1ms
 * with zero server load. Gracefully no-ops in environments without IndexedDB.
 */

const DB_NAME = 'opengym_med_offline_pack_v1'
const STORE_NAME = 'pack'
const PACK_KEY = 'current'
const DISMISSED_KEY = 'opengym_med_pack_dismissed_v1'

const INN_SYNONYMS = new Map([
  ['aspirin', 'acetylsalicylicacid'],
  ['asa', 'acetylsalicylicacid'],
  ['paracetamol', 'acetaminophen'],
  ['adrenaline', 'epinephrine'],
  ['noradrenaline', 'norepinephrine'],
  ['hctz', 'hydrochlorothiazide'],
  ['lthyroxine', 'levothyroxine'],
  ['thyroxine', 'levothyroxine'],
  ['vitamind3', 'cholecalciferol'],
  ['vitamind', 'cholecalciferol'],
  ['folate', 'folicacid'],
  ['vitaminb12', 'cyanocobalamin'],
  ['vitaminb6', 'pyridoxine'],
  ['vitaminb1', 'thiamine'],
  ['glibenclamide', 'glyburide'],
])

const FORM_NOISE_RE = /\b(tablets?|capsules?|oral|topical|iv|im|drops?|gel|cream|syrup|suspension|solution|spray|inhaler|injection|patch|powder|extended|release)\b/gi
const SALT_NOISE_RE = /\b(sodium|potassium|calcium|hydrochloride|hcl|sulfate|sulphate|acetate|maleate|fumarate|tartrate|citrate|phosphate|mesylate|besylate|nitrate|monohydrate|dihydrate)\b/gi

const normalizeText = value => String(value || '')
  .normalize('NFKC')
  .toLowerCase()
  .replace(/[يى]/g, 'ی')
  .replace(/ك/g, 'ک')
  .replace(/[\u200c\u200dـ]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()

const normalizeKey = value => String(value || '')
  .normalize('NFKC')
  .toLowerCase()
  .replace(/[يى]/g, 'ی')
  .replace(/ك/g, 'ک')
  .replace(/[\p{M}\p{Z}\s\u200c\u200dـ-]/gu, '')

export function isNativeMobileApp() {
  if (typeof window === 'undefined') return false
  const cap = window.Capacitor
  if (!cap) return false
  if (typeof cap.isNativePlatform === 'function') return Boolean(cap.isNativePlatform())
  return cap.platform === 'android' || cap.platform === 'ios'
}

export function isOfflinePromptDismissed() {
  try { return localStorage.getItem(DISMISSED_KEY) === '1' } catch { return false }
}

export function dismissOfflinePrompt() {
  try { localStorage.setItem(DISMISSED_KEY, '1') } catch { /* ignore */ }
}

function openPackDb() {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null)
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME)
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

let cachedRuntime = null

function compileRuntimePack(raw) {
  if (!raw || typeof raw !== 'object' || !raw.drugs || !raw.pairs) return null
  const majorSet = new Set(Array.isArray(raw.pairs.major) ? raw.pairs.major : [])
  const moderateSet = new Set(Array.isArray(raw.pairs.moderate) ? raw.pairs.moderate : [])
  const minorSet = new Set(Array.isArray(raw.pairs.minor) ? raw.pairs.minor : [])
  const allergyRules = (Array.isArray(raw.allergyRules) ? raw.allergyRules : []).map(r => ({
    ...r,
    re: new RegExp(r.pattern, 'i'),
    crossRe: r.crossPattern ? new RegExp(r.crossPattern, 'i') : null,
  }))
  return {
    meta: {
      version: raw.version || 'local',
      complete: Boolean(raw.complete),
      drugCount: Number(raw.drugCount) || Object.keys(raw.drugs).length,
      interactionCount: Number(raw.interactionCount) || (majorSet.size + moderateSet.size + minorSet.size),
      downloadedAt: raw.downloadedAt || Date.now(),
    },
    drugs: raw.drugs,
    aliases: raw.aliases || {},
    majorSet,
    moderateSet,
    minorSet,
    allergyRules,
  }
}

export function getLoadedOfflinePack() {
  return cachedRuntime
}

export async function loadOfflinePack() {
  if (cachedRuntime) return cachedRuntime
  try {
    const db = await openPackDb()
    if (!db) return null
    const raw = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly')
      const req = tx.objectStore(STORE_NAME).get(PACK_KEY)
      req.onsuccess = () => resolve(req.result || null)
      req.onerror = () => reject(req.error)
    })
    cachedRuntime = compileRuntimePack(raw)
    return cachedRuntime
  } catch {
    return null
  }
}

export async function saveOfflinePackData(rawPack) {
  const stamped = { ...rawPack, downloadedAt: Date.now() }
  const db = await openPackDb()
  if (db) {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      tx.objectStore(STORE_NAME).put(stamped, PACK_KEY)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  }
  cachedRuntime = compileRuntimePack(stamped)
  return cachedRuntime?.meta || null
}

export async function deleteOfflinePack() {
  cachedRuntime = null
  try {
    const db = await openPackDb()
    if (!db) return
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      tx.objectStore(STORE_NAME).delete(PACK_KEY)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  } catch { /* ignore */ }
}

export async function fetchOfflinePackMeta() {
  const resp = await fetch('/api/medications/offline-pack/meta', { headers: { Accept: 'application/json' } })
  if (!resp.ok) throw new Error('pack_meta_unavailable')
  return resp.json()
}

export async function downloadOfflinePack() {
  const resp = await fetch('/api/medications/offline-pack', { headers: { Accept: 'application/json' } })
  if (!resp.ok) throw new Error('pack_download_failed')
  const raw = await resp.json()
  return saveOfflinePackData(raw)
}

function resolveDrugIds(pack, rawLabel) {
  const label = String(rawLabel || '').trim()
  if (!label) return []
  const mapped = pack.aliases[normalizeKey(label)] || label
  const parts = mapped.split(/[+/]/).map(p => p.trim()).filter(Boolean)
  const out = new Set()

  for (const part of parts) {
    const aliasResolved = pack.aliases[normalizeKey(part)] || part
    const candidates = new Set()
    const push = k => {
      if (!k) return
      candidates.add(k)
      if (INN_SYNONYMS.has(k)) candidates.add(INN_SYNONYMS.get(k))
    }
    push(normalizeKey(aliasResolved))
    const cleaned = aliasResolved
      .replace(/\([^)]*\)/g, ' ')
      .replace(/\b\d+(?:\.\d+)?\s*(?:%|mg|mcg|g|ml|iu|units?)?\b/gi, ' ')
      .replace(FORM_NOISE_RE, ' ')
      .replace(/\s+/g, ' ')
      .trim()
    if (cleaned) {
      push(normalizeKey(cleaned))
      const noSalt = cleaned.replace(SALT_NOISE_RE, ' ').replace(/\s+/g, ' ').trim()
      if (noSalt) push(normalizeKey(noSalt))
    }
    for (const c of candidates) {
      const entry = pack.drugs[c]
      if (entry !== undefined) {
        if (Array.isArray(entry)) entry.forEach(id => out.add(id))
        else out.add(entry)
        break
      }
    }
  }
  return [...out]
}

/**
 * Checks a candidate medication against existing routine items & drug allergies 100% offline.
 * Returns { checkedOffline: boolean, allergyConflicts: [], interactions: [] }.
 */
export function checkOfflineMedicationSafety(
  candidateName,
  existingNames = [],
  drugAllergies = [],
  drugAllergiesOther = '',
  packOverride = null,
) {
  const pack = packOverride || cachedRuntime
  if (!pack) {
    return { checkedOffline: false, allergyConflicts: [], interactions: [] }
  }

  const rawName = String(candidateName || '').trim()
  const normName = normalizeText(rawName)
  const allergyConflicts = []
  const allergies = Array.isArray(drugAllergies) ? drugAllergies.filter(id => id && id !== 'none') : []

  for (const allergyId of allergies) {
    if (allergyId === 'other') continue
    const rule = pack.allergyRules.find(r => r.id === allergyId)
    if (!rule) continue
    if (rule.re.test(normName)) {
      allergyConflicts.push({
        allergyId: rule.id,
        labelFa: rule.labelFa,
        severity: 'high',
        reasonFa: `داروی «${rawName}» در گروه «${rule.labelFa}» قرار دارد و با سابقه حساسیت دارویی شما مغایرت دارد.`,
      })
    } else if (rule.crossRe && rule.crossRe.test(normName)) {
      allergyConflicts.push({
        allergyId: rule.id,
        labelFa: rule.labelFa,
        severity: 'medium',
        reasonFa: rule.crossNoteFa,
      })
    }
  }

  const customTerms = String(drugAllergiesOther || '')
    .split(/[,،\n;]+/)
    .map(t => t.trim())
    .filter(t => t.length >= 2)
  for (const term of customTerms) {
    const normTerm = normalizeText(term)
    if (normTerm && (normName.includes(normTerm) || normTerm.includes(normName))) {
      allergyConflicts.push({
        allergyId: 'other',
        labelFa: term,
        severity: 'high',
        reasonFa: `داروی «${rawName}» با حساسیت دارویی ثبت‌شده شما («${term}») مطابقت دارد.`,
      })
    }
  }

  const interactions = []
  const candIds = resolveDrugIds(pack, rawName)
  if (candIds.length > 0 && Array.isArray(existingNames) && existingNames.length > 0) {
    const seenPairs = new Set()
    for (const existingLabel of existingNames) {
      if (!existingLabel || normalizeKey(existingLabel) === normalizeKey(rawName)) continue
      const existIds = resolveDrugIds(pack, existingLabel)
      let worst = null
      for (const a of candIds) {
        for (const b of existIds) {
          if (a === b) continue
          const key = a < b ? `${a}:${b}` : `${b}:${a}`
          if (pack.majorSet.has(key)) worst = 'major'
          else if (pack.moderateSet.has(key) && worst !== 'major') worst = 'moderate'
          else if (pack.minorSet.has(key) && !worst) worst = 'minor'
        }
      }
      if (worst && !seenPairs.has(existingLabel)) {
        seenPairs.add(existingLabel)
        interactions.push({
          medication: rawName,
          interactingDrug: existingLabel,
          withMedication: existingLabel,
          severity: worst,
        })
      }
    }
  }

  return {
    checkedOffline: true,
    allergyConflicts,
    interactions,
  }
}
