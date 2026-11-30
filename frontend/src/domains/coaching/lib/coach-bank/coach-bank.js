/* The coach's own bank lives inside the synced trainer document (S.trainer.bank): a saved plan
 * then survives a wiped device and rides the store's normal push. One record shape with a kind tag
 * keeps workout, diet, supplement and food entries on the same add/patch/remove path, and each
 * payload is kept in exactly the shape the existing appliers consume, so no adapter layer sits
 * between the bank and a trainee's plan. */

export const COACH_BANK_KINDS = ['workout', 'diet', 'supplement', 'food', 'exercise', 'bundle', 'recipe']

export const COACH_BANK_MIGRATED_FLAG = 'biopad_coach_bank_migrated_v1'

export const LEGACY_BANK_KEYS = {
  routines: 'biopad_coach_custom_routines',
  foods: 'biopad_coach_custom_foods',
}

const LEGACY_MIGRATED_SUFFIX = '_migrated_v1'

function readJson(storage, key) {
  try {
    const raw = storage?.getItem(key)
    const parsed = raw ? JSON.parse(raw) : null
    return Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function makeBankId(seed, now = Date.now()) {
  const base = seed ?? Math.random().toString(36).slice(2, 8)
  return `cbank_${base}_${now.toString(36)}`
}

export function makeBankItem({
  kind,
  title,
  subtitle = '',
  source = 'custom',
  payload = {},
  coachId = null,
  id,
  now = Date.now(),
}) {
  const stamp = new Date(now).toISOString()
  return {
    id: id || makeBankId(undefined, now),
    kind,
    title,
    subtitle,
    coachId,
    source,
    isCoachBank: true,
    createdAt: stamp,
    updatedAt: stamp,
    payload,
  }
}

export function selectByKind(bank, kind) {
  if (!Array.isArray(bank)) return []
  return bank.filter(item => item && item.kind === kind)
}

export function addBankItem(bank, item) {
  return [item, ...(Array.isArray(bank) ? bank : [])]
}

export function patchBankItem(bank, id, patch, now = Date.now()) {
  if (!Array.isArray(bank)) return []
  return bank.map(item =>
    item?.id === id ? { ...item, ...patch, updatedAt: new Date(now).toISOString() } : item
  )
}

export function removeBankItem(bank, id) {
  if (!Array.isArray(bank)) return []
  return bank.filter(item => item?.id !== id)
}

export function findFoodBankRecords(bank) {
  return selectByKind(bank, 'food').map(item => item.payload)
}

function migrateRoutine(routine, coachId) {
  return makeBankItem({
    kind: 'workout',
    title: routine.title || 'الگوی تمرینی مربی',
    subtitle: routine.desc || '',
    source: 'custom',
    coachId,
    id: `cbank_${routine.id}`,
    payload: { days: routine.days || [], split: routine.title || '' },
  })
}

function migrateFood(food, coachId) {
  return makeBankItem({
    kind: 'food',
    title: food.nameFa || food.name || 'غذای شخصی مربی',
    subtitle: food.categoryFa || '',
    source: 'custom',
    coachId,
    id: `cbank_${food.id}`,
    payload: food,
  })
}

/**
 * Move the two device-only localStorage libraries into the synced bank once. Ids are derived from
 * the legacy ids so a second pass can never duplicate a record, and the old keys are renamed
 * rather than deleted so the move stays reversible.
 */
export function migrateLegacyLocalStorage(storage, { coachId = null } = {}) {
  if (storage?.getItem(COACH_BANK_MIGRATED_FLAG)) return { items: [], migrated: [] }

  const storedRoutines = readJson(storage, LEGACY_BANK_KEYS.routines) || []
  const storedFoods = readJson(storage, LEGACY_BANK_KEYS.foods) || []
  const items = [
    ...storedRoutines.filter(r => r?.id).map(r => migrateRoutine(r, coachId)),
    ...storedFoods.filter(f => f?.id).map(f => migrateFood(f, coachId)),
  ]

  const migrated = []
  for (const key of Object.values(LEGACY_BANK_KEYS)) {
    const raw = (() => {
      try {
        return storage?.getItem(key)
      } catch {
        return null
      }
    })()
    if (raw == null) continue
    try {
      storage.setItem(`${key}${LEGACY_MIGRATED_SUFFIX}`, raw)
      storage.removeItem(key)
      migrated.push(key)
    } catch {
      // A device that cannot write the renamed copy keeps the legacy key untouched; the next
      // start tries again rather than losing the records.
    }
  }

  try {
    storage.setItem(COACH_BANK_MIGRATED_FLAG, new Date().toISOString())
  } catch {
    // The flag is a convenience; derived ids keep a repeat migration harmless.
  }

  return { items, migrated }
}
