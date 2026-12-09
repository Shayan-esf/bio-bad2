import { t } from '@shared/lib/i18n/i18n-core.js'
import { EXDB } from './exercises-data.js'

// Pieces of kit the catalogue never names as an exercise's equipment — "dumbbell bench press" is
// tagged `dumbbell`, yet it needs a bench; "chin-up" is tagged `body weight`, yet it needs a bar.
// They are read off the exercise name instead of stored on 1,300 rows, and sit in the profile
// checklist beside the real equipment values.
export const ACCESSORIES = ['bench', 'pull-up bar']

// Machines that carry their own seat, bar or bench: "lever incline chest press" needs no bench.
const SELF_CONTAINED = new Set(['leverage machine', 'sled machine', 'assisted'])

// Which accessories an exercise needs, e.g. ['bench'] for "dumbbell incline bench press".
export function accessoriesOf(ex) {
  if (!ex.n || SELF_CONTAINED.has(ex.eq)) return []
  const n = ex.n.toLowerCase()
  const need = []
  if (/\bbench\b|\bincline\b|\bdecline\b/.test(n)) need.push('bench')
  if (/pull-up|pull up|chin-up|\bchin\b|hanging|muscle-up|muscle up/.test(n)) need.push('pull-up bar')
  return need
}

// The order the profile checklist shows kit in: body weight first, then the free weights people
// reach for, then machines, then the smaller implements, then cardio, then whatever is left over.
// Anything a future catalogue adds is not listed here and falls back to frequency order.
const EQUIPMENT_ORDER = [
  'body weight',
  'dumbbell',
  'cable',
  'barbell',
  'ez barbell',
  'olympic barbell',
  'trap bar',
  'kettlebell',
  'landmine',
  'leverage machine',
  'smith machine',
  'sled machine',
  'assisted',
  'band',
  'resistance band',
  'suspension trainer',
  'weighted',
  'weight plate',
  'medicine ball',
  'stability ball',
  'bosu ball',
  'sandbag',
  'rope',
  'roller',
  'wheel roller',
  'clubbell',
  'macebell',
  'elliptical machine',
  'stationary bike',
  'skierg machine',
  'stepmill machine',
  'upper body ergometer',
  'tire',
  'hammer',
]

// Every equipment value present in the catalogue, curated order first then most common,
// then the accessories — this becomes the checklist Settings shows when you build a profile.
export const ALL_EQUIPMENT = (() => {
  const c = {}
  EXDB.forEach(e => { if (e.eq) c[e.eq] = (c[e.eq] || 0) + 1 })
  // Clubbell has no catalogue entry yet (issue #393) but still belongs on the profile checklist
  // and the custom-exercise chips, beside the other free weights.
  const listed = EQUIPMENT_ORDER.filter(k => c[k] || k === 'clubbell')
  const rest = Object.keys(c).filter(k => !EQUIPMENT_ORDER.includes(k)).sort((a, b) => c[b] - c[a] || (a < b ? -1 : 1))
  return listed.concat(rest, ACCESSORIES)
})()

// Body weight is never gated by a profile — no gym or home setup can take it away from you,
// and every profile should be able to see bodyweight exercises regardless of what's checked.
// Only the accessory an exercise needs (a bar, a bench) can still gate it.
const ALWAYS_AVAILABLE = 'body weight'

export function activeProfile(S) {
  if (!S?.equipFilterOn) return null
  const profiles = S?.equipProfiles || []
  if (profiles.length > 0) {
    return profiles.find(p => p.id === S?.activeEquipId) || profiles[0]
  }
  return { id: 'default', name: GENERAL_EQUIPMENT, equipment: ALL_EQUIPMENT, accV: ACC_V }
}

// Whether an exercise is usable under the active profile. With filtering off, or no profile
// selected, everything is available — this is purely additive, never a trap that hides your
// whole library because you haven't set anything up yet.
export function exAvailable(S, ex) {
  const p = activeProfile(S)
  if (!p) return true
  return eqAvailable(profileEquipment(p), ex)
}

// A profile saved before the bench and the bar were on the checklist (#464) never had the chance
// to tick them; read as unticked, every bench press and pull-up would vanish from it overnight.
// It counts as having both until it is saved again, and the sheet shows them ticked.
export const ACC_V = 1

// The profile the Settings switch creates when equipment filtering is turned on with none saved.
// It names the gym, not a shortage of kit — see profileEquipment.
export const GENERAL_EQUIPMENT = 'General equipment'
export function profileEquipment(p) {
  const have = p?.equipment || []
  // Saved from the sheet, its own list — empty or not — is the answer. Stored empty and never
  // saved, it meant "nobody picked anything yet", and the Library kept one chip: body weight.
  if (!have.length && p && p.configured !== true &&
    (p.name === GENERAL_EQUIPMENT || p.name === t(GENERAL_EQUIPMENT) || p.id === 'default')) return ALL_EQUIPMENT
  return p && p.accV !== ACC_V ? [...new Set([...have, ...ACCESSORIES])] : have
}

// The same test against a bare equipment list, for callers that hold a profile rather than S.
export function eqAvailable(equipment, ex) {
  const have = equipment || []
  if (ex.eq && ex.eq !== ALWAYS_AVAILABLE) {
    // Equipment no profile can tick (an imported exercise's "custom") would hide the user's own
    // exercise under every profile, with no way to bring it back. It stays, like body weight.
    if (!ALL_EQUIPMENT.includes(ex.eq)) return true
    if (!have.includes(ex.eq)) return false
  }
  return accessoriesOf(ex).every(a => have.includes(a))
}

export function newProfile(name) {
  return { id: 'eq' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name, equipment: [], accV: ACC_V }
}

export function equipmentIcon(eq) {
  if (!eq) return 'dumbbell'
  const low = eq.toLowerCase()
  if (low.includes('barbell') || low.includes('trap bar')) return 'barbell'
  if (low.includes('dumbbell')) return 'dumbbell'
  if (low.includes('kettlebell') || low.includes('clubbell') || low.includes('macebell')) return 'kettlebell'
  if (low.includes('cable') || low.includes('machine') || low.includes('smith') || low.includes('sled') || low.includes('assisted')) return 'machine'
  if (low.includes('body weight')) return 'figureStrength'
  if (low.includes('band')) return 'repeat'
  if (low.includes('pull-up') || low.includes('pullup')) return 'pullup'
  if (low.includes('bench')) return 'layout'
  if (low.includes('bike') || low.includes('skierg') || low.includes('elliptical') || low.includes('stepmill')) return 'bike'
  if (low.includes('ball') || low.includes('plate') || low.includes('weighted')) return 'plate'
  if (low.includes('roller')) return 'ruler'
  if (low.includes('rope')) return 'steps'
  return 'dumbbell'
}

export {
  locationProfileName,
  presetEquipmentForLocation,
  equipmentPriorityForLocation,
  applyWorkoutLocationEquipment,
} from '@shared/lib/profile/location-equipment.js'
