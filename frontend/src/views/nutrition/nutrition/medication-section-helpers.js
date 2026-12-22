import { localTZ } from '@shared/lib/i18n/format.js'
import { ALL_DAYS } from '@domains/nutrition/lib/medication/schedule.js'
import { DEFAULT_DOSE } from '@domains/nutrition/lib/medication/dose.js'

export const endpoint = '/api/medications/reminders'
export const newReminder = kind => ({ name: '', kind, time: '', times: [], tz: localTZ(), push: false, active: true, days: [...ALL_DAYS], dose: { ...DEFAULT_DOSE }, inventory: null, nutrients: null, course: null })
export const inventoryPresets = [30, 60, 90, 120]
export const hasName = value => value.trim().length >= 2 && /[\p{L}\p{N}]/u.test(value)
export const timePresets = ['08:00', '12:00', '20:00', '22:00']
export const intervalPresets = [
  { id: 'q12', labelFa: 'هر ۱۲ ساعت', labelEn: 'Every 12h', times: ['08:00', '20:00'] },
  { id: 'q8', labelFa: 'هر ۸ ساعت', labelEn: 'Every 8h', times: ['08:00', '16:00', '00:00'] },
  { id: 'q6', labelFa: 'هر ۶ ساعت', labelEn: 'Every 6h', times: ['06:00', '12:00', '18:00', '00:00'] },
]
export const validReminderTime = value => !value || /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
export const routineActionClass = 'grid min-h-11 min-w-11 place-items-center rounded-lg border-0 bg-transparent text-[var(--label-2)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-500 disabled:opacity-40'

export function responseItems(result) {
  if (!Array.isArray(result.items)) throw Object.assign(new Error('Invalid medication routine response'), { code: 'bad-response' })
  return result.items
}

export function routineError(error) {
  const code = error.data?.code || error.data?.error
  if (code === 'medication_allergy_detected') return 'allergy'
  if (code === 'medication_interaction_detected') return 'interaction'
  if (code === 'medication_interaction_unavailable') return 'interactionUnavailable'
  if (code === 'medication_reminder_missing') return 'missing'
  if (code === 'medication_reminder_duplicate') return 'duplicate'
  if (code === 'medication_reminder_limit') return 'limit'
  if (error.status === 401) return 'session'
  if (code === 'medication_private' || code === 'ghost_mode_read_only') return 'access'
  if (error.status === 403) return 'denied'
  if (error.status === 400) return 'invalid'
  if (error.status === 404 || error.status === 405 || error.code === 'bad-response') return 'unavailable'
  return 'connection'
}
